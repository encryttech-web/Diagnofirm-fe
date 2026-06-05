import { Routes } from '@angular/router';
import { Dashboardcomponent } from './dashboardcomponent';

export default [
    { path: '', component: Dashboardcomponent },
    { path: 'dashboard', component: Dashboardcomponent },
    { path: '**', redirectTo: '/notfound' }
] as Routes;
