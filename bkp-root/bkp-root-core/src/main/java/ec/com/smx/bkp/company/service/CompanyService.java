package ec.com.smx.bkp.company.service;

import ec.com.smx.bkp.company.connector.ICompanyConnector;
import ec.com.smx.bkp.vo.company.CompanyVo;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

/**
 * Company service implementation.
 *
 * @author CWC on 05/11/2026.
 * @version 1.0
 */
@Lazy
@Service
public class CompanyService implements ICompanyService {


    private final ICompanyConnector companyConnector;

    /** Creates the company service with the supplied collaborators. */
    public CompanyService(ICompanyConnector companyConnector) {
        this.companyConnector = companyConnector;
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public CompanyVo findUniqueCompany(Integer companyCode) {
        return companyConnector.findUniqueCompany(companyCode);
    }

}
