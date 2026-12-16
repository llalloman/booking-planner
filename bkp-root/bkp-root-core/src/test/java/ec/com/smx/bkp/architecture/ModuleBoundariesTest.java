package ec.com.smx.bkp.architecture;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;

import ec.com.smx.bkp.company.connector.ICompanyConnector;
import ec.com.smx.bkp.company.service.CompanyService;
import ec.com.smx.bkp.country.entity.CountryEntity;
import ec.com.smx.bkp.vo.company.CompanyVo;
import java.lang.reflect.Constructor;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.Map;
import java.util.Set;
import java.util.List;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class ModuleBoundariesTest {

    static class DtoSimple { String nombre; }
    static class DtoConEntidad { List<CountryEntity> paises; }

    @Test
    void detectsJpaEntitiesAndEntityTypesInGenericDtoFields() throws Exception {
        assertFalse(ApiShapeInspector.exposesEntity(DtoSimple.class));
        assertTrue(ApiShapeInspector.exposesEntity(DtoConEntidad.class));
        assertTrue(ApiShapeInspector.exposesEntity(CountryEntity.class));
    }

    @Test
    void voClassesDoNotDeclareJpaEntities() throws Exception {
        List<String> violations = ApiShapeInspector.inspectVoClasses(CompanyVo.class);
        assertTrue(violations.isEmpty(), "Tipos JPA en contratos VO: " + violations);
    }

    @Test
    void detectsEntitiesInControllerReturnTypes() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            import java.util.List;
            class Demo {
                public List<CountryEntity> entidad() { return null; }
                public ec.com.smx.bkp.user.entity.UserEntity entidadCalificada() { return null; }
                public String dto() { return null; }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertTrue(violations.contains("entidad"));
        assertTrue(violations.contains("entidadCalificada"));
        assertFalse(violations.contains("dto"));
    }

    @Test
    void detectsEntitiesInControllerParameters() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            import java.util.List;
            class Demo {
                public void recibe(CountryEntity entidad) { }
                public void recibeLista(List<CountryEntity> entidades) { }
                public void recibeCalificada(ec.com.smx.bkp.user.entity.UserEntity entidad) { }
                public void recibeDto(String dto) { }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertTrue(violations.contains("recibe"));
        assertTrue(violations.contains("recibeLista"));
        assertTrue(violations.contains("recibeCalificada"));
        assertFalse(violations.contains("recibeDto"));
    }

    @Test
    void detectsEntitiesInGenericControllerMethodBounds() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            class Demo {
                public <T extends CountryEntity> T obtener() { return null; }
                @PostMapping <T extends ec.com.smx.bkp.user.entity.UserEntity> void crear(T value) { }
                public <T extends java.lang.Number> T seguro() { return null; }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertTrue(violations.contains("obtener"));
        assertTrue(violations.contains("crear"));
        assertFalse(violations.contains("seguro"));
    }

    @Test
    void detectsEntityBoundOnControllerTypeParameterUsedByMethod() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            class Demo<T extends CountryEntity> {
                public java.util.List<T> obtener() { return null; }
                @PostMapping void crear(T entidad) { }
                public String seguro() { return null; }
                public <T extends Number> T sombreado() { return null; }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertTrue(violations.contains("obtener"));
        assertTrue(violations.contains("crear"));
        assertFalse(violations.contains("seguro"));
        assertFalse(violations.contains("sombreado"));
    }

    @Test
    void respectsGenericParametersThatShadowImportedEntityNames() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            class Demo<CountryEntity extends Number> {
                public CountryEntity tipoDeClase() { return null; }
                public <CountryEntity extends Number> CountryEntity tipoDeMetodo() { return null; }
                public <T extends ec.com.smx.bkp.country.entity.CountryEntity> T entidadReal() { return null; }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertFalse(violations.contains("tipoDeClase"));
        assertFalse(violations.contains("tipoDeMetodo"));
        assertTrue(violations.contains("entidadReal"));
    }

    @Test
    void detectsTransitiveClassBoundsAndRespectsNestedShadowing() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            class Demo<A extends CountryEntity, B extends A, C extends B, N extends Number> {
                public C transitivo() { return null; }
                public <T extends B> T metodo() { return null; }
                public N seguro() { return null; }
                class Interior<X extends C> {
                    public X anidado() { return null; }
                }
                class Sombreado<A extends Number, X extends A> {
                    public X seguroAnidado() { return null; }
                }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertTrue(violations.contains("transitivo"));
        assertTrue(violations.contains("metodo"));
        assertTrue(violations.contains("anidado"));
        assertFalse(violations.contains("seguro"));
        assertFalse(violations.contains("seguroAnidado"));
    }

    @Test
    void detectsEntitiesInNonPublicMappedControllerMethods() throws Exception {
        String source = """
            import ec.com.smx.bkp.country.entity.CountryEntity;
            class Demo {
                @GetMapping CountryEntity obtener() { return null; }
                @org.springframework.web.bind.annotation.PostMapping
                void crear(CountryEntity entidad) { }
                CountryEntity helperInterno() { return null; }
            }
            """;
        List<String> violations = ControllerApiInspector.inspectSource(source);
        assertTrue(violations.contains("obtener"));
        assertTrue(violations.contains("crear"));
        assertFalse(violations.contains("helperInterno"));
    }

    @Test
    void controllerSignaturesDoNotExposeProjectEntities() throws Exception {
        String directory = System.getProperty("booking.controllerSourceDir");
        assertTrue(directory != null && !directory.isBlank(), "Gradle debe indicar la ubicación de controladores");
        List<String> violations = ControllerApiInspector.inspectDirectory(Path.of(directory));
        assertTrue(violations.isEmpty(), "Entidades en firmas de controladores: " + violations);
    }

    @Test
    void detectsCrossDomainRepositoryAndInternalReferences() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            import ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository;
            import ec.com.smx.bkp.campaign.repository.ICampaignRepository;
            import ec.com.smx.bkp.role.internal.Secret;
            class Demo { ec.com.smx.bkp.user.repository.IUserRepository user; }
            """;
        assertTrue(DomainBoundaryInspector.inspectSource(source).equals(Set.of(
            "ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository",
            "ec.com.smx.bkp.role.internal.Secret",
            "ec.com.smx.bkp.user.repository.IUserRepository")));
    }

    @Test
    void distinguishesNestedTypesAndWildcardImports() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            import ec.com.smx.bkp.user.internal.auth.First;
            import ec.com.smx.bkp.user.internal.auth.Second;
            import ec.com.smx.bkp.role.repository.impl.*;
            import static ec.com.smx.bkp.enterprise.internal.auth.Policy.check;
            class Demo { ec.com.smx.bkp.user.repository.impl.Direct value; }
            """;
        Set<String> expected = Set.of(
            "ec.com.smx.bkp.user.internal.auth.First",
            "ec.com.smx.bkp.user.internal.auth.Second",
            "ec.com.smx.bkp.role.repository.impl.*",
            "ec.com.smx.bkp.enterprise.internal.auth.Policy",
            "ec.com.smx.bkp.user.repository.impl.Direct");
        org.junit.jupiter.api.Assertions.assertEquals(expected, DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void retainsCompleteImportPathsRegardlessOfNamingConvention() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            import ec.com.smx.bkp.user.internal.Auth.checker;
            import ec.com.smx.bkp.user.repository.Impl.First;
            import static ec.com.smx.bkp.role.internal.auth.policy.check;
            import ec.com.smx.bkp.campaign.internal.Auth.own;
            class Demo { }
            """;
        org.junit.jupiter.api.Assertions.assertEquals(Set.of(
            "ec.com.smx.bkp.user.internal.Auth.checker",
            "ec.com.smx.bkp.user.repository.Impl.First",
            "ec.com.smx.bkp.role.internal.auth.policy"), DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void detectsFullyQualifiedLowercaseTypesInDeclarations() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            class Demo {
                ec.com.smx.bkp.user.internal.auth.policy field;
                java.util.List<ec.com.smx.bkp.role.repository.impl.lowercase> items;
                ec.com.smx.bkp.enterprise.repository.connector obtener(
                    ec.com.smx.bkp.subsidiary.internal.guard parametro) { return null; }
                ec.com.smx.bkp.campaign.internal.local own;
            }
            """;
        org.junit.jupiter.api.Assertions.assertEquals(Set.of(
            "ec.com.smx.bkp.user.internal.auth.policy",
            "ec.com.smx.bkp.role.repository.impl.lowercase",
            "ec.com.smx.bkp.enterprise.repository.connector",
            "ec.com.smx.bkp.subsidiary.internal.guard"), DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void detectsLowercaseTypesInConstructionAndTypeChecks() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            class Demo {
                void prueba(Object valor) {
                    new ec.com.smx.bkp.user.internal.factory();
                    Object resultado = (ec.com.smx.bkp.role.repository.adapter) valor;
                    boolean valido = valor instanceof ec.com.smx.bkp.enterprise.internal.checker;
                    Class<?> tipo = ec.com.smx.bkp.subsidiary.repository.element.class;
                }
            }
            """;
        org.junit.jupiter.api.Assertions.assertEquals(Set.of(
            "ec.com.smx.bkp.user.internal.factory",
            "ec.com.smx.bkp.role.repository.adapter",
            "ec.com.smx.bkp.enterprise.internal.checker",
            "ec.com.smx.bkp.subsidiary.repository.element"), DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void detectsLowercaseTypesInInheritanceAndGenericBounds() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            class Demo<T extends ec.com.smx.bkp.user.internal.policy>
                    extends ec.com.smx.bkp.role.repository.base
                    implements ec.com.smx.bkp.enterprise.internal.contract { }
            """;
        org.junit.jupiter.api.Assertions.assertEquals(Set.of(
            "ec.com.smx.bkp.user.internal.policy",
            "ec.com.smx.bkp.role.repository.base",
            "ec.com.smx.bkp.enterprise.internal.contract"), DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void detectsLowercaseTypesInPermitsAndArrayCreation() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            sealed class Demo permits ec.com.smx.bkp.user.internal.extension {
                void create() {
                    Object value = new ec.com.smx.bkp.role.repository.record[2];
                    Object local = new ec.com.smx.bkp.campaign.internal.item[1];
                }
            }
            """;
        org.junit.jupiter.api.Assertions.assertEquals(Set.of(
            "ec.com.smx.bkp.user.internal.extension",
            "ec.com.smx.bkp.role.repository.record"), DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void detectsLowercaseTypesInMethodAndConstructorReferences() throws Exception {
        String source = """
            package ec.com.smx.bkp.campaign.service;
            class Demo {
                Object first = ec.com.smx.bkp.user.internal.factory::create;
                Object second = ec.com.smx.bkp.role.repository.adapter::new;
                Object own = ec.com.smx.bkp.campaign.internal.helper::create;
            }
            """;
        org.junit.jupiter.api.Assertions.assertEquals(Set.of(
            "ec.com.smx.bkp.user.internal.factory",
            "ec.com.smx.bkp.role.repository.adapter"), DomainBoundaryInspector.inspectSource(source));
    }

    @Test
    void crossDomainReferencesAreRecordedInLegacyBaseline() throws Exception {
        Set<String> unexpected = DomainBoundaryInspector.unrecordedReferences();
        assertTrue(unexpected.isEmpty(), "Nuevos accesos entre dominios: " + unexpected);
    }

    @Test
    void detectsCyclesIncludingSelfReferences() {
        assertFalse(ProjectDependencyGraph.hasCycle(Map.of("a", Set.of("b"), "b", Set.of())));
        assertTrue(ProjectDependencyGraph.hasCycle(Map.of("a", Set.of("b"), "b", Set.of("a"))));
        assertTrue(ProjectDependencyGraph.hasCycle(Map.of("a", Set.of("a"))));
        assertTrue(ProjectDependencyGraph.hasCycle(Map.of("a", Set.of(), "b", Set.of("c"), "c", Set.of("b"))));
    }

    @Test
    void rejectsMissingOrMalformedGraph() {
        assertThrows(IllegalArgumentException.class, () -> ProjectDependencyGraph.parse(null));
        assertThrows(IllegalArgumentException.class, () -> ProjectDependencyGraph.parse(":a=:b;:a="));
        assertThrows(IllegalArgumentException.class, () -> ProjectDependencyGraph.parse("bad-entry"));
        assertThrows(IllegalArgumentException.class, () -> ProjectDependencyGraph.parse(":a=:missing"));
        assertThrows(IllegalArgumentException.class, () -> ProjectDependencyGraph.parse(":a=:b,;:b="));
        assertThrows(IllegalArgumentException.class, () -> ProjectDependencyGraph.parse(":a=:b,, :c;:b=;:c="));
    }

    @Test
    void declaredGradleProjectDependenciesContainNoCycle() {
        String graph = System.getProperty("booking.projectDependencyGraph");
        Map<String, Set<String>> dependencies = ProjectDependencyGraph.parse(graph);
        assertTrue(dependencies.keySet().containsAll(Set.of(":bkp-root-services", ":bkp-root-core", ":bkp-root-client", ":bkp-root-vo")),
            "Gradle debe proporcionar los cuatro proyectos al análisis");
        assertTrue(dependencies.get(":bkp-root-services").contains(":bkp-root-core"));
        assertTrue(dependencies.get(":bkp-root-core").containsAll(Set.of(":bkp-root-client", ":bkp-root-vo")));
        assertTrue(dependencies.get(":bkp-root-client").contains(":bkp-root-vo"));
        assertFalse(ProjectDependencyGraph.hasCycle(dependencies), "Existe un ciclo de dependencias entre proyectos Gradle");
    }

    @Test
    void companyServiceReceivesItsConnectorContractThroughConstructor() throws Exception {
        Constructor<CompanyService> constructor = CompanyService.class.getConstructor(ICompanyConnector.class);
        assertArrayEquals(new Class<?>[] {ICompanyConnector.class}, constructor.getParameterTypes());
        assertFalse(Arrays.stream(CompanyService.class.getDeclaredFields())
            .anyMatch(field -> field.isAnnotationPresent(Autowired.class)),
            "El servicio piloto no debe usar inyección en campos");
        assertArrayEquals(new Class<?>[] {ICompanyConnector.class},
            Arrays.stream(CompanyService.class.getDeclaredFields())
                .filter(field -> !Modifier.isStatic(field.getModifiers()))
                .map(field -> field.getType()).toArray(Class<?>[]::new),
            "Las dependencias del servicio piloto deben usar su contrato de conector");
    }
}
