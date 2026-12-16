# Inventario estático del backend (T004)

Inventario de código local del 9 de diciembre de 2026. La propiedad indicada por paquete es candidata, no una asignación organizacional aprobada. Incluye archivos sin seguimiento existentes. Se registran imports explícitos; referencias totalmente calificadas, SQL, reflexión y dependencias indirectas requieren revisión adicional.

## Archivos por módulo y dominio

### bkp-root-client

- **campaign**: `campaign/entity/CampaignContactEntity.java`, `campaign/entity/CampaignEntity.java`, `campaign/entity/CampaignParticipantEntity.java`, `campaign/repository/ICampaignContactRepository.java`, `campaign/repository/ICampaignParticipantRepository.java`, `campaign/repository/ICampaignRepository.java`, `campaign/repository/IEligibleCampaignUserRepository.java`, `campaign/service/ICampaignContactService.java`, `campaign/service/ICampaignParticipantService.java`, `campaign/service/ICampaignService.java`.
- **catalog**: `catalog/connector/ICatalogConnector.java`, `catalog/service/ICatalogService.java`.
- **city**: `city/entity/CityEntity.java`, `city/repository/ICityRepository.java`, `city/service/ICityService.java`.
- **common**: `common/BkpRootConstants.java`, `common/BkpRootMessages.java`, `common/entity/BookingAuditableEntity.java`, `common/entity/CatalogAuditEntity.java`, `common/repository/ICatalogRepository.java`, `common/service/CatalogContext.java`, `common/service/ICatalogService.java`.
- **company**: `company/connector/ICompanyConnector.java`, `company/service/ICompanyService.java`.
- **country**: `country/entity/CountryEntity.java`, `country/repository/ICountryRepository.java`, `country/service/ICountryService.java`.
- **enterprise**: `enterprise/entity/EnterpriseEntity.java`, `enterprise/repository/IAuthorizedEnterpriseRepository.java`, `enterprise/repository/IEnterpriseRepository.java`, `enterprise/service/IAuthorizedEnterpriseService.java`, `enterprise/service/IEnterpriseService.java`.
- **establishment**: `establishment/entity/EstablishmentEntity.java`, `establishment/repository/IEstablishmentRepository.java`, `establishment/service/IEstablishmentService.java`.
- **exception**: `exception/BkpRootException.java`, `exception/BkpRootRuntimeException.java`, `exception/EntityNotFoundException.java`.
- **file**: `file/connector/IFileConnector.java`.
- **format**: `format/entity/FormatEntity.java`, `format/repository/IFormatRepository.java`, `format/service/IFormatService.java`.
- **parameter**: `parameter/entity/ParametersEntity.java`, `parameter/repository/IParametersRepository.java`, `parameter/service/IParametersService.java`.
- **person**: `person/entity/PersonEntity.java`, `person/repository/IPersonRepository.java`, `person/service/IPersonService.java`.
- **region**: `region/entity/RegionEntity.java`, `region/repository/IRegionRepository.java`, `region/service/IRegionService.java`.
- **role**: `role/entity/RoleCapabilityEntity.java`, `role/entity/RoleEntity.java`, `role/entity/UserRoleAssignmentEntity.java`, `role/repository/ICapabilityAuthorizationRepository.java`, `role/repository/IRoleCapabilityRepository.java`, `role/repository/IRoleRepository.java`, `role/repository/IUserRoleAssignmentRepository.java`, `role/service/ICapabilityAuthorizationService.java`, `role/service/IRoleCapabilityService.java`, `role/service/IRoleService.java`, `role/service/IUserRoleAssignmentService.java`.
- **subsidiary**: `subsidiary/entity/SubsidiaryEntity.java`, `subsidiary/repository/IAuthorizedSubsidiaryRepository.java`, `subsidiary/repository/ISubsidiaryRepository.java`, `subsidiary/service/IAuthorizedSubsidiaryService.java`, `subsidiary/service/ISubsidiaryService.java`.
- **unit**: `unit/entity/UnitEntity.java`, `unit/repository/IUnitRepository.java`, `unit/service/IUnitService.java`.
- **user**: `user/entity/UserEntity.java`, `user/repository/IUserRepository.java`, `user/service/CurrentUserIdentity.java`, `user/service/CurrentUserProfileResult.java`, `user/service/ICurrentUserProfileService.java`, `user/service/IUserService.java`.
- **util**: `util/AuthorizationUtils.java`, `util/DateUtil.java`, `util/ProjectUtil.java`.

### bkp-root-core

- **campaign**: `campaign/repository/CampaignContactRepository.java`, `campaign/repository/CampaignParticipantRepository.java`, `campaign/repository/CampaignRepository.java`, `campaign/repository/EligibleCampaignUserRepository.java`, `campaign/service/CampaignAccessPolicy.java`, `campaign/service/CampaignContactService.java`, `campaign/service/CampaignParticipantService.java`, `campaign/service/CampaignService.java`.
- **catalog**: `catalog/connector/CatalogConnector.java`, `catalog/service/CatalogService.java`.
- **city**: `city/repository/CityRepository.java`, `city/service/CityService.java`.
- **common**: `common/repository/CatalogRepository.java`, `common/service/AuthorizationTransactionLock.java`, `common/service/CatalogDependencyGuard.java`, `common/service/CatalogService.java`, `common/service/CorporateAudit.java`.
- **company**: `company/connector/CompanyConnector.java`, `company/service/CompanyService.java`.
- **config**: `config/BkpRootConfiguration.java`.
- **country**: `country/repository/CountryRepository.java`, `country/service/CountryService.java`.
- **enterprise**: `enterprise/repository/AuthorizedEnterpriseRepository.java`, `enterprise/repository/EnterpriseRepository.java`, `enterprise/service/AuthorizedEnterpriseService.java`, `enterprise/service/EnterpriseService.java`.
- **establishment**: `establishment/repository/EstablishmentRepository.java`, `establishment/service/EstablishmentService.java`.
- **file**: `file/connector/FileConnector.java`.
- **format**: `format/repository/FormatRepository.java`, `format/service/FormatService.java`.
- **parameter**: `parameter/repository/ParametersRepository.java`, `parameter/service/ParametersService.java`.
- **person**: `person/repository/PersonRepository.java`, `person/service/PersonService.java`.
- **region**: `region/repository/RegionRepository.java`, `region/service/RegionService.java`.
- **role**: `role/repository/CapabilityAuthorizationRepository.java`, `role/repository/RoleCapabilityRepository.java`, `role/repository/RoleRepository.java`, `role/repository/UserRoleAssignmentRepository.java`, `role/service/CapabilityAuthorizationService.java`, `role/service/RoleCapabilityService.java`, `role/service/RoleService.java`, `role/service/UserRoleAssignmentService.java`.
- **subsidiary**: `subsidiary/repository/AuthorizedSubsidiaryRepository.java`, `subsidiary/repository/SubsidiaryRepository.java`, `subsidiary/service/AuthorizedSubsidiaryService.java`, `subsidiary/service/SubsidiaryService.java`.
- **unit**: `unit/repository/UnitRepository.java`, `unit/service/UnitService.java`.
- **user**: `user/repository/UserRepository.java`, `user/service/CurrentUserProfileService.java`, `user/service/UserIdentityGuard.java`, `user/service/UserService.java`.

## Importaciones explícitas entre dominios

Incluye imports a entidades y repositorios; su existencia es una excepción candidata a revisar, no una autorización del límite futuro. Los tipos `vo`, `common`, `util` y `exception` se consideran transversales en este inventario, sin dar por aprobada su propiedad.

### bkp-root-client

- `campaign/entity/CampaignEntity.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `campaign/entity/CampaignEntity.java` -> `ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity`
- `campaign/entity/CampaignParticipantEntity.java` -> `ec.com.smx.bkp.user.entity.UserEntity`
- `city/entity/CityEntity.java` -> `ec.com.smx.bkp.country.entity.CountryEntity`
- `city/entity/CityEntity.java` -> `ec.com.smx.bkp.region.entity.RegionEntity`
- `enterprise/entity/EnterpriseEntity.java` -> `ec.com.smx.bkp.country.entity.CountryEntity`
- `establishment/entity/EstablishmentEntity.java` -> `ec.com.smx.bkp.city.entity.CityEntity`
- `establishment/entity/EstablishmentEntity.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `establishment/entity/EstablishmentEntity.java` -> `ec.com.smx.bkp.format.entity.FormatEntity`
- `establishment/entity/EstablishmentEntity.java` -> `ec.com.smx.bkp.region.entity.RegionEntity`
- `establishment/entity/EstablishmentEntity.java` -> `ec.com.smx.bkp.user.entity.UserEntity`
- `format/entity/FormatEntity.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `format/entity/FormatEntity.java` -> `ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity`
- `region/entity/RegionEntity.java` -> `ec.com.smx.bkp.country.entity.CountryEntity`
- `role/entity/RoleEntity.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `role/entity/UserRoleAssignmentEntity.java` -> `ec.com.smx.bkp.user.entity.UserEntity`
- `role/entity/UserRoleAssignmentEntity.java` -> `ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity`
- `subsidiary/entity/SubsidiaryEntity.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `unit/entity/UnitEntity.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`

### bkp-root-core

- `campaign/service/CampaignAccessPolicy.java` -> `ec.com.smx.bkp.role.service.ICapabilityAuthorizationService`
- `campaign/service/CampaignParticipantService.java` -> `ec.com.smx.bkp.user.entity.UserEntity`
- `campaign/service/CampaignParticipantService.java` -> `ec.com.smx.bkp.user.repository.IUserRepository`
- `campaign/service/CampaignParticipantService.java` -> `ec.com.smx.bkp.role.service.ICapabilityAuthorizationService`
- `campaign/service/CampaignService.java` -> `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository`
- `campaign/service/CampaignService.java` -> `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository`
- `city/service/CityService.java` -> `ec.com.smx.bkp.country.repository.ICountryRepository`
- `city/service/CityService.java` -> `ec.com.smx.bkp.region.repository.IRegionRepository`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.city.entity.CityEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.country.entity.CountryEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.format.entity.FormatEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.region.entity.RegionEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.user.entity.UserEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.role.entity.RoleEntity`
- `common/service/CatalogDependencyGuard.java` -> `ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity`
- `enterprise/service/EnterpriseService.java` -> `ec.com.smx.bkp.country.repository.ICountryRepository`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.city.entity.CityEntity`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.city.repository.ICityRepository`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.enterprise.entity.EnterpriseEntity`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.format.entity.FormatEntity`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.format.repository.IFormatRepository`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.region.entity.RegionEntity`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.region.repository.IRegionRepository`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.user.entity.UserEntity`
- `establishment/service/EstablishmentService.java` -> `ec.com.smx.bkp.user.repository.IUserRepository`
- `format/service/FormatService.java` -> `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository`
- `format/service/FormatService.java` -> `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository`
- `region/service/RegionService.java` -> `ec.com.smx.bkp.country.repository.ICountryRepository`
- `role/service/RoleService.java` -> `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository`
- `role/service/UserRoleAssignmentService.java` -> `ec.com.smx.bkp.user.repository.IUserRepository`
- `role/service/UserRoleAssignmentService.java` -> `ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity`
- `role/service/UserRoleAssignmentService.java` -> `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository`
- `subsidiary/service/SubsidiaryService.java` -> `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository`
- `unit/service/UnitService.java` -> `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository`
- `unit/service/UnitService.java` -> `ec.com.smx.bkp.role.service.ICapabilityAuthorizationService`

## Pruebas existentes

- **bkp-root-client/test**: `ec/com/smx/bkp/common/BkpRootConstantsTest.java`, `ec/com/smx/bkp/common/BkpRootMessagesTest.java`, `ec/com/smx/bkp/common/entity/CatalogIndexMappingTest.java`, `ec/com/smx/bkp/parameter/entity/ParametersEntityTest.java`, `ec/com/smx/bkp/person/entity/PersonEntityTest.java`, `ec/com/smx/bkp/util/AuthorizationUtilsTest.java`, `ec/com/smx/bkp/util/DateUtilTest.java`, `ec/com/smx/bkp/util/ProjectUtilTest.java`.
- **bkp-root-core/test**: `ec/com/smx/bkp/catalog/connector/CatalogConnectorTest.java`, `ec/com/smx/bkp/catalog/service/CatalogServiceTest.java`, `ec/com/smx/bkp/city/service/CityServiceTest.java`, `ec/com/smx/bkp/common/service/CatalogConcurrencyIntegrationTest.java`, `ec/com/smx/bkp/common/service/CatalogDependencyGuardTest.java`, `ec/com/smx/bkp/common/service/CorporateAuditTest.java`, `ec/com/smx/bkp/company/connector/CompanyConnectorTest.java`, `ec/com/smx/bkp/company/service/CompanyServiceTest.java`, `ec/com/smx/bkp/country/service/CountryServiceTest.java`, `ec/com/smx/bkp/file/connector/FileConnectorTest.java`, `ec/com/smx/bkp/parameter/repository/ParametersRepositoryTest.java`, `ec/com/smx/bkp/parameter/service/ParametersServiceTest.java`, `ec/com/smx/bkp/person/repository/PersonRepositoryTest.java`, `ec/com/smx/bkp/person/service/PersonServiceTest.java`.
- **bkp-root-core/integration-test**: `ec/com/smx/bkp/service/ParametersIntegrationTest.java`, `ec/com/smx/bkp/service/PersonIntegrationTest.java`.
- **bkp-root-services/test**: `ec/com/smx/bkp/config/LocalKeycloakCatalogSecurityConfigurationTest.java`, `ec/com/smx/bkp/controller/BkpRootSpringBootApplicationTest.java`, `ec/com/smx/bkp/controller/catalog/CatalogControllerTest.java`, `ec/com/smx/bkp/controller/catalogcommon/CatalogAccessTest.java`, `ec/com/smx/bkp/controller/company/CompanyControllerTest.java`, `ec/com/smx/bkp/controller/file/FileControllerTest.java`, `ec/com/smx/bkp/controller/parameter/ParametersControllerTest.java`, `ec/com/smx/bkp/controller/person/PersonControllerTest.java`, `ec/com/smx/bkp/controller/person/v2/PersonControllerV2Test.java`, `ec/com/smx/bkp/controller/preferences/PreferencesServiceTest.java`.
- **bkp-root-services/integration-test**: `ec/com/smx/bkp/controller/parameter/ParametersIntegrationTest.java`, `ec/com/smx/bkp/controller/ParametersIntegrationTest.java`, `ec/com/smx/bkp/controller/person/PersonIntegrationTest.java`, `ec/com/smx/bkp/controller/PersonIntegrationTest.java`.

## Responsables y seguimiento

- Propietario de cada capacidad y responsables de revisión de excepciones: pendientes de asignación por CF/equipo backend.
- Revisar cada dependencia antes de sustituirla por una API interna; no se movieron clases ni se cambió el comportamiento.
- El inventario no certifica el contrato HTTP ni la ausencia de entidades JPA en respuestas.
