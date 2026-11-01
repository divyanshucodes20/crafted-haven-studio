
import { onAuthStateChanged } from "firebase/auth";
import { Suspense, lazy, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/protected-route";
import { getCurrentUser } from "./redux/api/userAPI";
import { userExist, userNotExist } from "./redux/reducer/userReducer";
import { RootState } from "./redux/store";
import { auth } from "../firebase";
import { Loader } from "lucide-react";
import { Toaster } from "sonner";

// Lazy-loaded pages
const Home = lazy(() => import("./pages/home"));
const Login = lazy(() => import("./pages/login"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Shop = lazy(() => import("./pages/Shop"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Cart = lazy(() => import("./pages/Cart"));
const Orders = lazy(() => import("./pages/Orders"));
const OrderDetails = lazy(() => import("./pages/OrderDetails"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Contact = lazy(() => import("./pages/Contact"));
const WriteReview = lazy(() => import("./pages/WriteReview"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Profile = lazy(() => import("./pages/Profile"));


// Lazy-loaded admin pages
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminProducts = lazy(() => import("./pages/admin/Products"));
const ProductEdit = lazy(() => import("./pages/admin/ProductEdit"));
const ProductNew = lazy(()=>import("./pages/admin/ProductNew"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const OrderEdit = lazy(() => import("./pages/admin/OrderEdit"));
const Customers = lazy(() => import("./pages/admin/Customers"));
const Coupons = lazy(() => import("./pages/admin/Coupons"));
const Marketing = lazy(() => import("./pages/admin/Marketing"));
const UserReviews = lazy(() => import("./pages/admin/UserReviews"));
const BarChartPage = lazy(() => import("./pages/admin/BarChartPage"));
const PieChartPage = lazy(() => import("./pages/admin/PieChartPage"));
const LineChartPage = lazy(() => import("./pages/admin/LineChartPage"));

const publicPageMetadata: Record<string, { title: string; description: string }> = {
  "/": {
    title: "We Flora | Small-Batch Botanical Clothing",
    description: "Shop We Flora's small-batch kurtis, co-ords, shirts and dresses made from breathable natural fabrics and inspired by botanical calm.",
  },
  "/products": {
    title: "Shop Kurtis, Co-ords, Shirts and Dresses | We Flora",
    description: "Browse We Flora's small-batch clothing collection, made with breathable cotton, linen and mulmul fabrics.",
  },
  "/about": {
    title: "About We Flora | Small-Batch Clothing",
    description: "Meet We Flora, a small clothing label creating botanical-inspired kurtis, co-ords and dresses in natural fabrics.",
  },
  "/contact": {
    title: "Contact We Flora",
    description: "Get in touch with We Flora about orders, sizing, products and our small-batch clothing collections.",
  },
};

const RouteMetadata = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = publicPageMetadata[pathname] ?? {
      title: "We Flora | Small-Batch Botanical Clothing",
      description: "Small-batch kurtis, co-ords, shirts and dresses made from breathable natural fabrics.",
    };
    const canonicalUrl = `https://weflora.in${pathname === "/" ? "/" : pathname}`;

    document.title = metadata.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", metadata.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonicalUrl);
  }, [pathname]);

  return null;
};

const App = () => {
  const { user, loading } = useSelector((state: RootState) => state.userReducer);
  const dispatch = useDispatch();

 useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      try {
        const data = await getCurrentUser();
        dispatch(userExist(data.user));
      } catch (error: any) {
        if (error.response?.status === 404) {
          // Firebase user exists but profile hasn't been created yet
          dispatch(userNotExist());
        } else {
          console.error(error);
          dispatch(userNotExist());
        }
      }
    } else {
      dispatch(userNotExist());
    }
  });

  return () => unsubscribe();
}, [dispatch]);
  

  return loading ? (
    <div className="flex items-center justify-center min-h-screen">
      <Loader className="animate-spin" size={32} />
    </div>
  ) : (
    <Router>
      <ScrollToTop />
      <RouteMetadata />
      <Navbar user={user} />
      <Toaster richColors/>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader className="animate-spin" size={32} />
        </div>
      }>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Shop />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/write-review" element={<WriteReview />} />

          {/* Only accessible if NOT logged in */}
          <Route
            path="/login"
            element={
              <ProtectedRoute isAuthenticated={!user}>
                <Login />
              </ProtectedRoute>
            }
          />

          {/* Accessible only if logged in */}
          <Route
            path="/orders"
            element={
              <ProtectedRoute isAuthenticated={!!user}>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute isAuthenticated={!!user}>
                <OrderDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute isAuthenticated={!!user}>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute isAuthenticated={!!user}>
                <Checkout />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute isAuthenticated={!!user} adminOnly={true} admin={user?.role === "admin"}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/:id" element={<ProductEdit />} />
            <Route path="products/new" element={<ProductNew />} />
            <Route path="customers" element={<Customers />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<OrderEdit />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="marketing" element={<Marketing />} />
            <Route path="user-reviews" element={<UserReviews />} />
            <Route path="charts/bar" element={<BarChartPage />} />
            <Route path="charts/pie" element={<PieChartPage />} />
            <Route path="charts/line" element={<LineChartPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </Router>
  );
};

export default App;
