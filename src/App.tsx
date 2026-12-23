import { Route, Routes } from "react-router-dom";
import { PublicLayout } from "@/layouts/PublicLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { RoleRoute } from "@/auth/RoleRoute";
import { Forbidden, NotFound } from "@/components/StatusPages";
import { StorefrontPage } from "@/features/storefront/StorefrontPage";
import { ProductDetailPage } from "@/features/storefront/ProductDetailPage";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { CartPage } from "@/features/cart/CartPage";
import { ProfilePage } from "@/features/profile/ProfilePage";
import { CheckoutPage } from "@/features/checkout/CheckoutPage";
import { PaymentPage } from "@/features/checkout/PaymentPage";
import { OrdersPage } from "@/features/orders/OrdersPage";
import { OrderDetailPage } from "@/features/orders/OrderDetailPage";
import { DashboardPage } from "@/features/backoffice/DashboardPage";
import { CategoriesPage } from "@/features/backoffice/CategoriesPage";
import { ProductTypesPage } from "@/features/backoffice/ProductTypesPage";
import { ProductsPage } from "@/features/backoffice/ProductsPage";
import { VendorsPage } from "@/features/backoffice/VendorsPage";
import { BatchesPage } from "@/features/backoffice/BatchesPage";
import { StaffOrdersPage } from "@/features/backoffice/StaffOrdersPage";
import { UsersPage } from "@/features/backoffice/UsersPage";
import { HardDeletePage } from "@/features/backoffice/HardDeletePage";
import { AnalyticsPage } from "@/features/backoffice/AnalyticsPage";
import { RestockPage } from "@/features/backoffice/RestockPage";
import { WastePage } from "@/features/backoffice/WastePage";
import { PromoCodesPage } from "@/features/backoffice/PromoCodesPage";
import { PickingBoardPage } from "@/features/backoffice/PickingBoardPage";
import { OutboxPage } from "@/features/outbox/OutboxPage";
import { GetAppPage } from "@/features/getapp/GetAppPage";
import { PrivacyPage } from "@/features/privacy/PrivacyPage";
import { VerifyEmailPage } from "@/features/auth/VerifyEmailPage";
import { ReceiptPage } from "@/features/orders/ReceiptPage";
import { FavouritesPage } from "@/features/favourites/FavouritesPage";
import { RecipesPage } from "@/features/recipes/RecipesPage";
import { RecipeDetailPage } from "@/features/recipes/RecipeDetailPage";

/**
 * Full route tree. Pages that aren't built yet render <Placeholder/>; each
 * FE task swaps its placeholder for the real screen.
 */
export default function App() {
  return (
    <Routes>
      {/* Public storefront + customer area */}
      <Route element={<PublicLayout />}>
        <Route index element={<StorefrontPage />} />
        <Route path="product/:id" element={<ProductDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="recipes" element={<RecipesPage />} />
        <Route path="app" element={<GetAppPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="recipes/:slug" element={<RecipeDetailPage />} />

        {/* Customer-only */}
        <Route element={<RoleRoute allow={["CUSTOMER"]} />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="pay/:orderId" element={<PaymentPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="favourites" element={<FavouritesPage />} />
          <Route path="orders/:id/receipt" element={<ReceiptPage />} />
          <Route path="emails" element={<OutboxPage />} />
        </Route>
      </Route>

      {/* Back-office: STAFF + ADMIN */}
      <Route element={<RoleRoute allow={["STAFF", "ADMIN"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="staff" element={<DashboardPage />} />
          <Route path="staff/categories" element={<CategoriesPage />} />
          <Route path="staff/product-types" element={<ProductTypesPage />} />
          <Route path="staff/products" element={<ProductsPage />} />
          <Route path="staff/vendors" element={<VendorsPage />} />
          <Route path="staff/batches" element={<BatchesPage />} />
          <Route path="staff/orders" element={<StaffOrdersPage />} />
          <Route path="staff/analytics" element={<AnalyticsPage />} />
          <Route path="staff/restock" element={<RestockPage />} />
          <Route path="staff/waste" element={<WastePage />} />
          <Route path="staff/promos" element={<PromoCodesPage />} />
          <Route path="staff/board" element={<PickingBoardPage />} />
          <Route path="staff/outbox" element={<OutboxPage />} />

          {/* Admin-only */}
          <Route element={<RoleRoute allow={["ADMIN"]} />}>
            <Route path="admin" element={<DashboardPage />} />
            <Route path="admin/users" element={<UsersPage />} />
            <Route path="admin/hard-delete" element={<HardDeletePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/forbidden" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
