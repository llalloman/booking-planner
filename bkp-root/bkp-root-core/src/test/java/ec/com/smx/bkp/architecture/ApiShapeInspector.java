package ec.com.smx.bkp.architecture;

import java.io.IOException;
import java.io.InputStream;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.jar.JarFile;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.springframework.asm.AnnotationVisitor;
import org.springframework.asm.ClassReader;
import org.springframework.asm.ClassVisitor;
import org.springframework.asm.FieldVisitor;
import org.springframework.asm.MethodVisitor;
import org.springframework.asm.Opcodes;
import org.springframework.asm.RecordComponentVisitor;

/** Inspecciona declaraciones compiladas, sin cargar cada clase del módulo VO. */
final class ApiShapeInspector {
    private static final String VO_PREFIX = "ec/com/smx/bkp/vo/";
    private static final Pattern ENTITY_TYPE = Pattern.compile("ec/com/smx/bkp/[^;<]+/entity/");

    private ApiShapeInspector() {}

    static boolean exposesEntity(Class<?> type) throws IOException {
        String resource = "/" + type.getName().replace('.', '/') + ".class";
        try (InputStream bytes = type.getResourceAsStream(resource)) {
            if (bytes == null) {
                throw new IOException("No se encontró la clase " + type.getName());
            }
            return exposesEntity(bytes);
        }
    }

    static List<String> inspectVoClasses(Class<?> anchor) throws IOException, URISyntaxException {
        Path location = Path.of(anchor.getProtectionDomain().getCodeSource().getLocation().toURI());
        List<String> violations = new ArrayList<>();
        int count = 0;
        if (Files.isDirectory(location)) {
            Path base = location.resolve(VO_PREFIX);
            if (!Files.isDirectory(base)) {
                throw new IOException("No existe el directorio de clases VO: " + base);
            }
            try (Stream<Path> paths = Files.walk(base)) {
                for (Path file : paths.filter(p -> p.toString().endsWith(".class")).toList()) {
                    count++;
                    try (InputStream bytes = Files.newInputStream(file)) {
                        if (exposesEntity(bytes)) violations.add(location.relativize(file).toString());
                    }
                }
            }
        } else {
            try (JarFile jar = new JarFile(location.toFile())) {
                var entries = jar.entries();
                while (entries.hasMoreElements()) {
                    var entry = entries.nextElement();
                    if (entry.getName().startsWith(VO_PREFIX) && entry.getName().endsWith(".class")) {
                        count++;
                        try (InputStream bytes = jar.getInputStream(entry)) {
                            if (exposesEntity(bytes)) violations.add(entry.getName());
                        }
                    }
                }
            }
        }
        if (count == 0) throw new IOException("No se encontraron clases VO para inspeccionar");
        return List.copyOf(violations);
    }

    private static boolean exposesEntity(InputStream bytes) throws IOException {
        class Visitor extends ClassVisitor {
            private boolean found;
            Visitor() { super(Opcodes.ASM9); }
            private void check(String value) {
                if (value != null && (value.equals("Ljakarta/persistence/Entity;")
                    || value.equals("Ljavax/persistence/Entity;") || ENTITY_TYPE.matcher(value).find())) found = true;
            }
            @Override public void visit(int version, int access, String name, String signature, String superName, String[] interfaces) {
                check(signature); check(superName);
                if (interfaces != null) for (String item : interfaces) check(item);
            }
            @Override public AnnotationVisitor visitAnnotation(String descriptor, boolean visible) { check(descriptor); return null; }
            @Override public FieldVisitor visitField(int access, String name, String descriptor, String signature, Object value) {
                check(descriptor); check(signature); return null;
            }
            @Override public MethodVisitor visitMethod(int access, String name, String descriptor, String signature, String[] exceptions) {
                check(descriptor); check(signature); return null;
            }
            @Override public RecordComponentVisitor visitRecordComponent(String name, String descriptor, String signature) {
                check(descriptor); check(signature); return null;
            }
        }
        Visitor visitor = new Visitor();
        new ClassReader(bytes).accept(visitor, ClassReader.SKIP_CODE | ClassReader.SKIP_DEBUG | ClassReader.SKIP_FRAMES);
        return visitor.found;
    }
}
