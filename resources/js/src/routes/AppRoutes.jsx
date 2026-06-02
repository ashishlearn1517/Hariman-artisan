import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { CompanyProfileFormPage } from '@/pages/administration/company-profile/CompanyProfileFormPage';
import { CompanyProfileViewPage } from '@/pages/administration/company-profile/CompanyProfileViewPage';
import { DepartmentMasterPage } from '@/pages/administration/masters/DepartmentMasterPage';
import { DesignationMasterPage } from '@/pages/administration/masters/DesignationMasterPage';
import { PermissionsPage } from '@/pages/administration/permissions/PermissionsPage';
import { RolesPage } from '@/pages/administration/roles/RolesPage';
import { UsersPage } from '@/pages/administration/users/UsersPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { ModulePlaceholderPage } from '@/pages/modules/ModulePlaceholderPage';
import { ProductMasterPage } from '@/pages/product-management/ProductMasterPage';
import { ProductRegistrationPage } from '@/pages/product-management/ProductRegistrationPage';
import { RegisteredProductsPage } from '@/pages/product-management/RegisteredProductsPage';
import { GuestRoute } from './GuestRoute';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
    return (
        <Routes>
            <Route element={<GuestRoute />}>
                <Route path="/auth" element={<AuthLayout />}>
                    <Route index element={<Navigate to="/auth/signin" replace />} />
                    <Route path="signin" element={<LoginPage />} />
                    <Route path="signup" element={<RegisterPage />} />
                    <Route path="forgot-password" element={<ForgotPasswordPage />} />
                </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/inventory" element={<ModulePlaceholderPage title="Inventory" />} />
                    <Route path="/suppliers" element={<ModulePlaceholderPage title="Suppliers" />} />
                    <Route path="/purchase" element={<ModulePlaceholderPage title="Purchase" />} />
                    <Route path="/production" element={<ModulePlaceholderPage title="Production" />} />
                    <Route path="/reports" element={<ModulePlaceholderPage title="Reports" />} />
                    <Route path="/settings" element={<ModulePlaceholderPage title="Settings" />} />
                    <Route path="/product-management/products" element={<ProductRegistrationPage />} />
                    <Route path="/product-management/registered" element={<RegisteredProductsPage />} />
                    <Route path="/product-management/masters/:master" element={<ProductMasterPage />} />
                    <Route path="/administration/company-profile" element={<CompanyProfileFormPage />} />
                    <Route path="/administration/company-profile/view" element={<CompanyProfileViewPage />} />
                    <Route path="/administration/departments" element={<DepartmentMasterPage />} />
                    <Route path="/administration/designations" element={<DesignationMasterPage />} />
                    <Route path="/administration/users" element={<UsersPage />} />
                    <Route path="/administration/roles" element={<RolesPage />} />
                    <Route path="/administration/permissions" element={<PermissionsPage />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
