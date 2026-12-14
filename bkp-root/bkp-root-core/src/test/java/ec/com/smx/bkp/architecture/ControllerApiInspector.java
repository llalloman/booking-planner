package ec.com.smx.bkp.architecture;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.CompilationUnitTree;
import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.Tree;
import com.sun.source.util.JavacTask;
import com.sun.source.util.TreeScanner;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.ToolProvider;

/** Analiza tipos declarados en firmas públicas sin ejecutar ni cargar controladores. */
final class ControllerApiInspector {
    private static final Pattern ENTITY = Pattern.compile("ec\\.com\\.smx\\.bkp\\.[a-zA-Z0-9_.]+\\.entity\\.");
    private static final Set<String> MAPPINGS = Set.of(
            "RequestMapping", "GetMapping", "PostMapping", "PutMapping", "PatchMapping", "DeleteMapping");
    private ControllerApiInspector() {}

    private static boolean isMapped(MethodTree method) {
        return method.getModifiers().getAnnotations().stream().anyMatch(annotation -> {
            String name = annotation.getAnnotationType().toString();
            return MAPPINGS.contains(name.substring(name.lastIndexOf('.') + 1));
        });
    }

    static List<String> inspectDirectory(Path directory) throws IOException {
        if (!Files.isDirectory(directory)) throw new IOException("No existe el directorio de controladores: " + directory);
        List<String> violations = new ArrayList<>();
        try (Stream<Path> files = Files.walk(directory)) {
            List<Path> sources = files.filter(path -> path.toString().endsWith(".java")).toList();
            if (sources.isEmpty()) throw new IOException("No se encontraron controladores para inspeccionar");
            for (Path source : sources) {
                for (String method : inspectSource(Files.readString(source))) {
                    violations.add(directory.relativize(source) + ":" + method);
                }
            }
        }
        return List.copyOf(violations);
    }

    static List<String> inspectSource(String source) throws IOException {
        var compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) throw new IOException("Se requiere un JDK para analizar controladores");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var file = new SimpleJavaFileObject(URI.create("string:///Controller.java"), JavaFileObject.Kind.SOURCE) {
            @Override public CharSequence getCharContent(boolean ignoreEncodingErrors) { return source; }
        };
        var task = (JavacTask) compiler.getTask(null, null, diagnostics, List.of("-proc:none"), null, List.of(file));
        Iterable<? extends CompilationUnitTree> units = task.parse();
        if (diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR)) {
            throw new IOException("No se pudo analizar el código de controlador: " + diagnostics.getDiagnostics());
        }
        List<String> violations = new ArrayList<>();
        for (CompilationUnitTree unit : units) {
            Set<String> entities = new HashSet<>();
            unit.getImports().forEach(entry -> {
                String imported = entry.getQualifiedIdentifier().toString();
                if (ENTITY.matcher(imported).find()) {
                    String simple = imported.substring(imported.lastIndexOf('.') + 1);
                    if (simple.equals("*")) violations.add("importación de entidad con comodín");
                    else entities.add(simple);
                }
            });
            new TreeScanner<Void, Void>() {
                private final Deque<Map<String, Boolean>> classBounds = new ArrayDeque<>();

                private boolean referencesEntity(Tree type) {
                    AtomicBoolean found = new AtomicBoolean();
                    new TreeScanner<Void, Void>() {
                        @Override public Void visitIdentifier(IdentifierTree node, Void ignored) {
                            String name = node.getName().toString();
                            boolean parameter = false;
                            for (Map<String, Boolean> bounds : classBounds) {
                                if (bounds.containsKey(name)) {
                                    if (bounds.get(name)) found.set(true);
                                    parameter = true;
                                    break;
                                }
                            }
                            if (!parameter && entities.contains(name)) found.set(true);
                            return super.visitIdentifier(node, ignored);
                        }
                        @Override public Void visitMemberSelect(MemberSelectTree node, Void ignored) {
                            if (ENTITY.matcher(node.toString()).find()) found.set(true);
                            return super.visitMemberSelect(node, ignored);
                        }
                    }.scan(type, null);
                    return found.get();
                }

                @Override public Void visitClass(ClassTree type, Void unused) {
                    Map<String, Boolean> bounds = new HashMap<>();
                    type.getTypeParameters().forEach(parameter -> bounds.put(parameter.getName().toString(), false));
                    classBounds.push(bounds);
                    try {
                        boolean changed;
                        do {
                            changed = false;
                            for (var parameter : type.getTypeParameters()) {
                                String name = parameter.getName().toString();
                                if (!bounds.get(name) && parameter.getBounds().stream().anyMatch(this::referencesEntity)) {
                                    bounds.put(name, true);
                                    changed = true;
                                }
                            }
                        } while (changed);
                        return super.visitClass(type, unused);
                    }
                    finally { classBounds.pop(); }
                }

                @Override public Void visitMethod(MethodTree method, Void unused) {
                    if (method.getReturnType() != null && (method.getModifiers().getFlags().contains(javax.lang.model.element.Modifier.PUBLIC)
                            || isMapped(method))) {
                        AtomicBoolean entityFound = new AtomicBoolean();
                        Set<String> methodParameters = new HashSet<>();
                        method.getTypeParameters().forEach(parameter -> methodParameters.add(parameter.getName().toString()));
                        TreeScanner<Void, Void> typeScanner = new TreeScanner<>() {
                            @Override public Void visitIdentifier(IdentifierTree node, Void ignored) {
                                String name = node.getName().toString();
                                if (!methodParameters.contains(name)) {
                                    boolean classParameter = false;
                                    for (Map<String, Boolean> bounds : classBounds) {
                                        if (bounds.containsKey(name)) {
                                            if (bounds.get(name)) entityFound.set(true);
                                            classParameter = true;
                                            break;
                                        }
                                    }
                                    if (!classParameter && entities.contains(name)) entityFound.set(true);
                                }
                                return super.visitIdentifier(node, ignored);
                            }
                            @Override public Void visitMemberSelect(MemberSelectTree node, Void ignored) {
                                if (ENTITY.matcher(node.toString()).find()) entityFound.set(true);
                                return super.visitMemberSelect(node, ignored);
                            }
                        };
                        typeScanner.scan(method.getReturnType(), null);
                        method.getTypeParameters().forEach(parameter -> typeScanner.scan(parameter.getBounds(), null));
                        method.getParameters().forEach(parameter -> typeScanner.scan(parameter.getType(), null));
                        if (entityFound.get()) violations.add(method.getName().toString());
                    }
                    return super.visitMethod(method, unused);
                }
            }.scan(unit, null);
        }
        return List.copyOf(violations);
    }
}
