import { Routes } from '@angular/router';
import { authGuard } from './_helpers';
import { Role } from './_models';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./home/home.component').then(x => x.HomeComponent),
        canActivate: [authGuard]
    },
    {
        path: 'account',
        loadChildren: () => import('./account/account.module').then(x => x.AccountModule)
    },
    {
        path: 'profile',
        loadComponent: () => import('./profile/layout.component').then(x => x.LayoutComponent),
        canActivate: [authGuard],
        children: [
            { path: '', loadComponent: () => import('./profile/details.component').then(x => x.DetailsComponent) },
            { path: 'update', loadComponent: () => import('./profile/update.component').then(x => x.UpdateComponent) }
        ]
    },
    {
        path: 'admin',
        loadComponent: () => import('./admin/layout.component').then(x => x.LayoutComponent),
        canActivate: [authGuard],
        data: { roles: [Role.Admin] },
        children: [
            { path: '', loadComponent: () => import('./admin/overview.component').then(x => x.OverviewComponent) },
            {
                path: 'accounts',
                children: [
                    { path: '', loadComponent: () => import('./admin/accounts/list.component').then(x => x.ListComponent) },
                    { path: 'add', loadComponent: () => import('./admin/accounts/add-edit.component').then(x => x.AddEditComponent) },
                    { path: 'edit/:id', loadComponent: () => import('./admin/accounts/add-edit.component').then(x => x.AddEditComponent) }
                ]
            }
        ]
    },
    { path: '**', redirectTo: '' }
];
