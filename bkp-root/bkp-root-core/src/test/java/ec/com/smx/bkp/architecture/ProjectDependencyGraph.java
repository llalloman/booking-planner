package ec.com.smx.bkp.architecture;

import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

final class ProjectDependencyGraph {
    private ProjectDependencyGraph() {}

    static Map<String, Set<String>> parse(String graph) {
        if (graph == null || graph.isBlank()) {
            throw new IllegalArgumentException("Gradle no proporcionó el grafo de proyectos");
        }
        Map<String, Set<String>> result = new HashMap<>();
        for (String entry : graph.split(";")) {
            String[] parts = entry.split("=", -1);
            if (parts.length != 2 || parts[0].isBlank() || result.containsKey(parts[0])) {
                throw new IllegalArgumentException("Grafo de proyectos inválido: " + entry);
            }
            Set<String> dependencies = parts[1].isEmpty() ? Set.of()
                : Arrays.stream(parts[1].split(",", -1)).collect(Collectors.toUnmodifiableSet());
            result.put(parts[0], dependencies);
        }
        for (var entry : result.entrySet()) {
            for (String dependency : entry.getValue()) {
                if (dependency.isBlank() || !result.containsKey(dependency)) {
                    throw new IllegalArgumentException("Dependencia de proyecto no incluida en el grafo: " + dependency);
                }
            }
        }
        return Map.copyOf(result);
    }

    static boolean hasCycle(Map<String, Set<String>> graph) {
        Set<String> visiting = new HashSet<>();
        Set<String> visited = new HashSet<>();
        for (String project : graph.keySet()) {
            if (visit(project, graph, visiting, visited)) {
                return true;
            }
        }
        return false;
    }

    private static boolean visit(String project, Map<String, Set<String>> graph,
                                 Set<String> visiting, Set<String> visited) {
        if (visiting.contains(project)) {
            return true;
        }
        if (visited.contains(project)) {
            return false;
        }
        visiting.add(project);
        for (String dependency : graph.getOrDefault(project, Set.of())) {
            if (visit(dependency, graph, visiting, visited)) {
                return true;
            }
        }
        visiting.remove(project);
        visited.add(project);
        return false;
    }
}
