import { Routes } from '@angular/router';
import { Diagnofirmcomponent } from './diagnofirmcomponent';
import { Healthcondition } from './healthcondition/healthcondition';
import { Organs } from './organs/organs';
import { Package } from './package/package';
import { Testingfacilities } from './testingfacilities/testingfacilities';
import { Qualityassurance } from './qualityassurance/qualityassurance';
import { Testdirectory } from './testdirectory/testdirectory';
import { Servicemanual } from './servicemanual/servicemanual';
import { Newsletter } from './newsletter/newsletter';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { Source } from './source';
import { Topbars } from './topbars/topbars';
import { Privacypolicy } from './privacypolicy/privacypolicy';
import { Termsandcondition } from './termsandcondition/termsandcondition';
import { Cart } from './cart/cart';
import { Checkout } from './checkout/checkout';
import { Thankyou } from './thankyou/thankyou';
import { Productview } from './productview/productview';
import { FindNearbyCentersComponent } from './find-nearby-centerscomponent/find-nearby-centerscomponent';
import { TestimonialComponent } from './testimonialcomponent/testimonialcomponent';
import { Productlist } from './productlist/productlist';
import { PackageDetail } from './package/package-detail/package-detail';
import { Covid19 } from './covid-19/covid-19';
import { NursingPhlebotomy } from './nursing-phlebotomy/nursing-phlebotomy';
import { SampleProcessing } from './sample-processing/sample-processing';
import { ClinicalMicrobiology } from './clinical-microbiology/clinical-microbiology';
import { FlowCytometry } from './flow-cytometry/flow-cytometry';
import { Virology } from './virology/virology';
import { ClinicalChemistry } from './clinical-chemistry/clinical-chemistry';
import { Haematology } from './haematology/haematology';
import { SerologyImmunology } from './serology-immunology/serology-immunology';
import { CytologyHistology } from './cytology-histology/cytology-histology';
import { Covid19Laboratory } from './covid-19-laboratory/covid-19-laboratory';


export default [
    {
        path: '',
        component: Diagnofirmcomponent,
        children: [
            { path: 'dashboard', loadChildren: () => import('./dashboard/routes') },
        ]
    },    
    { path: 'healthcondition', component: Healthcondition },
    { path: 'organs', component: Organs },
    { path: 'packages', component: Package },
    { path: 'testingfacilities', component: Testingfacilities },
    { path: 'qualityassurance', component: Qualityassurance },
    { path: 'testdirectory', component: Testdirectory },
    { path: 'servicemanual', component: Servicemanual },
    { path: 'newsletter', component: Newsletter },
    { path: 'about', component: About },
    { path: 'contact', component: Contact },
    { path: 'topbars', component: Topbars },
    { path: 'privacypolicy', component: Privacypolicy },
    { path: 'termsandcondition', component: Termsandcondition },
    { path: 'cart', component: Cart },
    { path: 'checkout', component: Checkout },
    { path: 'thankyou', component: Thankyou },
    { path: 'productview', component: Productview },
    { path: 'findNearbyCenters', component: FindNearbyCentersComponent },
    { path: 'testimonial', component: TestimonialComponent },
    { path: 'productlist', component: Productlist },
    { path: 'packageDetail', component: PackageDetail },

    { path: 'covid-19', component: Covid19 },
    { path: 'nursing-phlebotomy', component: NursingPhlebotomy },
    { path: 'sample-processing', component: SampleProcessing },
    { path: 'clinical-microbiology', component: ClinicalMicrobiology },
    { path: 'flow-cytometry', component: FlowCytometry },
    { path: 'virology', component: Virology },
    { path: 'clinical-chemistry', component: ClinicalChemistry },
    { path: 'haematology', component: Haematology },
    { path: 'serology-immunology', component: SerologyImmunology },
    { path: 'cytology-histology', component: CytologyHistology },
    { path: 'covid-19-laboratory', component: Covid19Laboratory },

    { path: '**', redirectTo: '/notfound' }
    
] as Routes;
