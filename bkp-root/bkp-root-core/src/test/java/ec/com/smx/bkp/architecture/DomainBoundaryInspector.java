package ec.com.smx.bkp.architecture;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.CompilationUnitTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.MemberReferenceTree;
import com.sun.source.tree.ImportTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.NewArrayTree;
import com.sun.source.tree.NewClassTree;
import com.sun.source.tree.TypeCastTree;
import com.sun.source.tree.TypeParameterTree;
import com.sun.source.tree.InstanceOfTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.JavacTask;
import com.sun.source.util.TreeScanner;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.ToolProvider;

/** Detecta referencias directas a repositorios o paquetes internos de otro dominio. */
final class DomainBoundaryInspector {
    private DomainBoundaryInspector() {}

    static Set<String> inspectSource(String source) throws IOException {
        return inspectBatch(java.util.Map.of("example", source)).get("example");
    }

    private static java.util.Map<String, Set<String>> inspectBatch(java.util.Map<String, String> sources) throws IOException {
        var compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) throw new IOException("Se requiere un JDK");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        java.util.Map<URI, String> names = new java.util.HashMap<>();
        List<JavaFileObject> files = new java.util.ArrayList<>();
        for (var entry : sources.entrySet()) {
            URI uri = URI.create("string:///Source" + files.size() + ".java");
            names.put(uri, entry.getKey());
            files.add(new SimpleJavaFileObject(uri, JavaFileObject.Kind.SOURCE) {
                @Override public CharSequence getCharContent(boolean ignored) { return entry.getValue(); }
            });
        }
        var task = (JavacTask) compiler.getTask(null, null, diagnostics, List.of("-proc:none"), null, files);
        Iterable<? extends CompilationUnitTree> units = task.parse();
        if (diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR)) {
            throw new IOException("No se pudo analizar el archivo: " + diagnostics.getDiagnostics());
        }
        java.util.Map<String, Set<String>> results = new java.util.HashMap<>();
        for (CompilationUnitTree unit : units) {
            Set<String> result = new HashSet<>();
            results.put(names.get(unit.getSourceFile().toUri()), result);
            String pkg = unit.getPackageName() == null ? "" : unit.getPackageName().toString();
            String[] owner = pkg.split("\\.");
            if (owner.length < 5 || !pkg.startsWith("ec.com.smx.bkp.")) continue;
            new TreeScanner<Void, Void>() {
                private void inspectDeclaredType(Tree type) {
                    if (type == null) return;
                    new TreeScanner<Void, Void>() {
                        @Override public Void visitMemberSelect(MemberSelectTree node, Void ignored) {
                            String name = node.toString();
                            String[] parts = name.split("\\.");
                            if (parts.length >= 7 && parts[0].equals("ec") && parts[1].equals("com")
                                    && parts[2].equals("smx") && parts[3].equals("bkp")
                                    && !parts[4].equals(owner[4])
                                    && (parts[5].equals("repository") || parts[5].equals("internal"))) {
                                boolean allLowercase = java.util.Arrays.stream(parts, 6, parts.length)
                                        .allMatch(part -> !part.isEmpty() && !Character.isUpperCase(part.charAt(0)));
                                if (allLowercase) result.add(name);
                                return null;
                            }
                            return super.visitMemberSelect(node, ignored);
                        }
                    }.scan(type, null);
                }
                @Override public Void visitClass(ClassTree node, Void ignored) {
                    inspectDeclaredType(node.getExtendsClause());
                    node.getImplementsClause().forEach(this::inspectDeclaredType);
                    node.getPermitsClause().forEach(this::inspectDeclaredType);
                    return super.visitClass(node, ignored);
                }
                @Override public Void visitTypeParameter(TypeParameterTree node, Void ignored) {
                    node.getBounds().forEach(this::inspectDeclaredType);
                    return super.visitTypeParameter(node, ignored);
                }
                @Override public Void visitVariable(VariableTree node, Void ignored) {
                    inspectDeclaredType(node.getType());
                    return super.visitVariable(node, ignored);
                }
                @Override public Void visitMethod(MethodTree node, Void ignored) {
                    inspectDeclaredType(node.getReturnType());
                    return super.visitMethod(node, ignored);
                }
                @Override public Void visitNewArray(NewArrayTree node, Void ignored) {
                    inspectDeclaredType(node.getType());
                    return super.visitNewArray(node, ignored);
                }
                @Override public Void visitNewClass(NewClassTree node, Void ignored) {
                    inspectDeclaredType(node.getIdentifier());
                    return super.visitNewClass(node, ignored);
                }
                @Override public Void visitTypeCast(TypeCastTree node, Void ignored) {
                    inspectDeclaredType(node.getType());
                    return super.visitTypeCast(node, ignored);
                }
                @Override public Void visitInstanceOf(InstanceOfTree node, Void ignored) {
                    inspectDeclaredType(node.getType());
                    return super.visitInstanceOf(node, ignored);
                }
                @Override public Void visitMemberReference(MemberReferenceTree node, Void ignored) {
                    inspectDeclaredType(node.getQualifierExpression());
                    return super.visitMemberReference(node, ignored);
                }
                @Override public Void visitImport(ImportTree node, Void ignored) {
                    String name = node.getQualifiedIdentifier().toString();
                    String[] parts = name.split("\\.");
                    if (parts.length >= 7 && parts[0].equals("ec") && parts[1].equals("com")
                        && parts[2].equals("smx") && parts[3].equals("bkp")
                        && !parts[4].equals(owner[4])
                        && (parts[5].equals("repository") || parts[5].equals("internal"))) {
                        if (node.isStatic() && parts.length >= 8) {
                            name = name.substring(0, name.lastIndexOf('.'));
                        }
                        result.add(name);
                    }
                    return null;
                }
                @Override public Void visitMemberSelect(MemberSelectTree node, Void ignored) {
                    if (node.getIdentifier().contentEquals("class")) inspectDeclaredType(node.getExpression());
                    String[] parts = node.toString().split("\\.");
                    if (parts.length >= 7 && parts[0].equals("ec") && parts[1].equals("com")
                        && parts[2].equals("smx") && parts[3].equals("bkp")
                        && !parts[4].equals(owner[4])
                        && (parts[5].equals("repository") || parts[5].equals("internal"))) {
                        for (int i = 6; i < parts.length; i++) {
                            if (parts[i].equals("*") || (!parts[i].isEmpty() && Character.isUpperCase(parts[i].charAt(0)))) {
                                result.add(String.join(".", java.util.Arrays.copyOf(parts, i + 1)));
                                break;
                            }
                        }
                    }
                    return super.visitMemberSelect(node, ignored);
                }
            }.scan(unit, null);
        }
        return results;
    }

    static Set<String> unrecordedReferences() throws IOException {
        Set<String> found = new HashSet<>();
        java.util.Map<String, String> sourcesByPath = new java.util.HashMap<>();
        for (String module : List.of("bkp-root-core", "bkp-root-client")) {
            String configured = System.getProperty("booking.sources." + module);
            if (configured == null) throw new IOException("Falta directorio fuente de " + module);
            Path root = Path.of(configured);
            if (!Files.isDirectory(root)) throw new IOException("Directorio inexistente: " + root);
            try (Stream<Path> files = Files.walk(root)) {
                List<Path> sources = files.filter(p -> p.toString().endsWith(".java")).toList();
                if (sources.isEmpty()) throw new IOException("No hay fuentes en " + root);
                for (Path source : sources) {
                    String name = module + "/src/main/java/" + root.relativize(source).toString().replace('\\', '/');
                    sourcesByPath.put(name, Files.readString(source));
                }
            }
        }
        inspectBatch(sourcesByPath).forEach((name, references) ->
            references.forEach(reference -> found.add(name + "|" + reference)));
        try (var stream = DomainBoundaryInspector.class.getResourceAsStream("/architecture/legacy-boundaries.txt")) {
            if (stream == null) throw new IOException("Falta inventario de dependencias heredadas");
            String content = new String(stream.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
            content.lines().map(String::strip).filter(line -> !line.isEmpty() && !line.startsWith("#"))
                .forEach(found::remove);
        }
        return Set.copyOf(found);
    }
}
