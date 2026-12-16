package ec.com.smx.bkp.catalog.connector;

import java.util.ArrayList;
import java.util.List;
import ec.com.kruger.spring.vo.v3.common.BaseResponseVo;
import ec.com.kruger.utilitario.loggin.v3.util.AmbienteConstantes;
import ec.com.smx.bkp.common.BkpRootConstants;
import ec.com.smx.bkp.util.AuthorizationUtils;
import ec.com.smx.bkp.vo.catalog.CatalogId;
import ec.com.smx.bkp.vo.catalog.CatalogVo;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.MockedConstruction;
import org.mockito.MockedStatic;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.ResolvableType;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

/**
 * Catalog connector test.
 *
 * @author CWC on 05/11/2026.
 */
@ExtendWith(MockitoExtension.class)
class CatalogConnectorTest {

    /**
     * Test.
     */
    @Test
    void testGetCatalogList() {
        List<CatalogVo> expectedResponseCatalog = new ArrayList<>();
        CatalogId id = new CatalogId("1",1);
        expectedResponseCatalog.add(CatalogVo.builder().id(id).build());
        BaseResponseVo<Object> responseBase = BaseResponseVo.builder().data(expectedResponseCatalog).build();
        ResponseEntity<BaseResponseVo<Object>> response = ResponseEntity.ok(responseBase);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_CATALOG_LIST)
            .concat("1");
        try (MockedConstruction<RestTemplate> mocked = Mockito.mockConstruction(RestTemplate.class,
            (mock, context) -> {
                Mockito.doReturn(response).when(mock).exchange(
                    Mockito.eq(url),
                    Mockito.eq(HttpMethod.GET),
                    Mockito.eq(new HttpEntity<BaseResponseVo<Object>>(new HttpHeaders())),
                    Mockito.<ParameterizedTypeReference<BaseResponseVo<Object>>>any());
            })) {

            // Mock static class AuthorizationUtils
            try (MockedStatic<AuthorizationUtils> utilities = Mockito
                    .mockStatic(AuthorizationUtils.class)) {
                utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());

                List<CatalogVo> actualResponse = new CatalogConnector().getCatalogs("1");

                Assertions.assertEquals(expectedResponseCatalog, actualResponse);
                @SuppressWarnings({"rawtypes", "unchecked"})
                ArgumentCaptor<ParameterizedTypeReference<?>> responseType =
                    (ArgumentCaptor) ArgumentCaptor.forClass(ParameterizedTypeReference.class);
                Mockito.verify(mocked.constructed().get(0)).exchange(
                    Mockito.eq(url), Mockito.eq(HttpMethod.GET), Mockito.any(HttpEntity.class),
                    responseType.capture());
                Assertions.assertEquals(CatalogVo.class, ResolvableType.forType(responseType.getValue().getType())
                    .getGeneric(0).getGeneric(0).resolve());
            }

        }
    }
    @Test
    void deserializesCatalogJsonWithSpringHttpConverters() {
        RestTemplate restTemplate = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(restTemplate);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_CATALOG_LIST)
            .concat("1");
        server.expect(requestTo(url)).andExpect(method(HttpMethod.GET))
            .andRespond(withSuccess("{\"data\":[{\"nameCatalogValue\":\"Ejemplo\"}]}",
                MediaType.APPLICATION_JSON));
        try (MockedStatic<AuthorizationUtils> utilities = Mockito.mockStatic(AuthorizationUtils.class)) {
            utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());
            List<CatalogVo> catalogs = new CatalogConnector(restTemplate).getCatalogs("1");
            Assertions.assertEquals(1, catalogs.size());
            Assertions.assertEquals("Ejemplo", catalogs.get(0).getNameCatalogValue());
        }
        server.verify();
    }

    @Test
    void rejectsEmptyBodyInsteadOfReturningAnEmptyCatalog() {
        RestTemplate client = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(client);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_CATALOG_LIST).concat("1");
        server.expect(requestTo(url)).andRespond(withSuccess());
        try (MockedStatic<AuthorizationUtils> utilities = Mockito.mockStatic(AuthorizationUtils.class)) {
            utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());
            IllegalStateException error = Assertions.assertThrows(IllegalStateException.class,
                () -> new CatalogConnector(client).getCatalogs("1"));
            Assertions.assertTrue(error.getMessage().contains("catalog"));
        }
        server.verify();
    }

    @Test
    void acceptsAnExplicitEmptyCatalog() {
        RestTemplate client = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(client);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_CATALOG_LIST).concat("1");
        server.expect(requestTo(url)).andRespond(withSuccess("{\"data\":[]}", MediaType.APPLICATION_JSON));
        try (MockedStatic<AuthorizationUtils> utilities = Mockito.mockStatic(AuthorizationUtils.class)) {
            utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());
            Assertions.assertTrue(new CatalogConnector(client).getCatalogs("1").isEmpty());
        }
        server.verify();
    }

    @Test
    void rejectsMissingCatalogData() {
        RestTemplate client = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(client);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_CATALOG_LIST).concat("1");
        server.expect(requestTo(url)).andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        try (MockedStatic<AuthorizationUtils> utilities = Mockito.mockStatic(AuthorizationUtils.class)) {
            utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());
            Assertions.assertThrows(IllegalStateException.class, () -> new CatalogConnector(client).getCatalogs("1"));
        }
        server.verify();
    }

}
