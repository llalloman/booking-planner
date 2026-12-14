package ec.com.smx.bkp.company.connector;

import ec.com.kruger.utilitario.loggin.v3.util.AmbienteConstantes;
import ec.com.smx.bkp.common.BkpRootConstants;
import ec.com.smx.bkp.util.AuthorizationUtils;
import ec.com.smx.bkp.vo.company.CompanyVo;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.MockedConstruction;
import org.mockito.MockedStatic;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

/**
 * Company connector test.
 *
 * @author CWC on 05/11/2026.
 */
@ExtendWith(MockitoExtension.class)
class CompanyConnectorTest {

    /**
     * Test.
     */
    @Test
    void company() {
        Integer companyCode = 1;
        CompanyVo expectedCompany = new CompanyVo();
        expectedCompany.setNumeroRuc("1790016919001");
        expectedCompany.setNombreCompania("CORPORACIÓN FAVORITA C.A.");
        expectedCompany.setCodigoCiudad("ECU.UIO");

      CompanyVo requestBody = CompanyVo.builder().codigoCompania(companyCode).build();

        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_COMPANY);
        ResponseEntity<CompanyVo> response = ResponseEntity.ok(expectedCompany);
        // Mock rest template
          try (MockedConstruction<RestTemplate> mocked = Mockito.mockConstruction(RestTemplate.class,
            (mock, context) -> {
              Mockito.doReturn(response).when(mock).exchange(url, HttpMethod.POST,
                new HttpEntity<>(requestBody, new HttpHeaders()),
                new ParameterizedTypeReference<CompanyVo>() {
                });
            })) {

            // Mock static class AuthorizationUtils
            try (MockedStatic<AuthorizationUtils> utilities = Mockito
                .mockStatic(AuthorizationUtils.class)) {
                utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());

                CompanyVo actualResponse = new CompanyConnector().findUniqueCompany(companyCode);

                Assertions.assertEquals(expectedCompany, actualResponse);
            }
        }
    }
    @Test
    void sendsCompanyCodeAndDeserializesHttpResponse() {
        RestTemplate client = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(client);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_COMPANY);
        server.expect(requestTo(url)).andExpect(method(HttpMethod.POST))
            .andExpect(header("Authorization", "Bearer test-token"))
            .andExpect(jsonPath("$.codigoCompania").value(7))
            .andRespond(withSuccess("{\"codigoCompania\":7,\"nombreCompania\":\"Ejemplo\"}",
                MediaType.APPLICATION_JSON));
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth("test-token");
        try (MockedStatic<AuthorizationUtils> utilities = Mockito.mockStatic(AuthorizationUtils.class)) {
            utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(headers);
            CompanyVo result = new CompanyConnector(client).findUniqueCompany(7);
            Assertions.assertEquals(7, result.getCodigoCompania());
            Assertions.assertEquals("Ejemplo", result.getNombreCompania());
        }
        server.verify();
    }

    @Test
    void rejectsEmptyCompanyResponse() {
        RestTemplate client = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(client);
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_COMPANY);
        server.expect(requestTo(url)).andRespond(withSuccess());
        try (MockedStatic<AuthorizationUtils> utilities = Mockito.mockStatic(AuthorizationUtils.class)) {
            utilities.when(AuthorizationUtils::getHeaderBySecret).thenReturn(new HttpHeaders());
            IllegalStateException error = Assertions.assertThrows(IllegalStateException.class,
                () -> new CompanyConnector(client).findUniqueCompany(7));
            Assertions.assertTrue(error.getMessage().contains("company"));
        }
        server.verify();
    }

}
