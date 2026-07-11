import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  useMyOrdersQuery,
  useGetMyPendingOrdersQuery,
  useGetMyCompletedOrdersQuery,
} from "@/redux/api/orderAPI";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, Package, ShoppingBag, Truck, Clock, CheckCircle, AlertCircle, Search, X } from "lucide-react";
import { TablePagination } from "@/components/admin/TablePagination";

const statusIcons = {
  "Processing": <Clock className="text-amber-500" />,
  "Shipped": <Truck className="text-blue-500" />,
  "Delivered": <CheckCircle className="text-green-500" />,
};

const ORDERS_PER_PAGE = 7;
const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

const milestoneLabel = (order: any) => {
  const paid = order.paymentStatus === "Completed";
  if (order.status === "Delivered") return `Delivered on ${fmtDate(order.updatedAt)}`;
  if (order.status === "Shipped") return `Shipped on ${fmtDate(order.updatedAt)}`;
  if (paid) return `Payment completed on ${fmtDate(order.updatedAt)}`;
  return `Updated on ${fmtDate(order.updatedAt)}`;
};

const OrderCard = ({ order }: { order: any }) => (
  <Card key={order._id} className="overflow-hidden">
    <CardHeader className="bg-gray-50">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <CardTitle className="text-base sm:text-lg break-all">Order #{order._id}</CardTitle>
          <CardDescription>
            Placed on {fmtDate(order.createdAt)} · {milestoneLabel(order)}
          </CardDescription>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full text-sm">
            {statusIcons[order.status as keyof typeof statusIcons] || <Package />}
            <span className="font-medium">{order.status}</span>
          </div>
          {order.paymentStatus && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              order.paymentStatus === "Completed" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
            }`}>
              {order.paymentStatus === "Completed" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <span className="font-medium">Payment: {order.paymentStatus}</span>
            </div>
          )}
        </div>
      </div>
    </CardHeader>
    <CardContent className="pt-6">
      <div>
        <h3 className="font-medium mb-3">Items</h3>
        <div className="space-y-4">
          {order.orderItems.slice(0, 2).map((item: any, index: number) => (
            <div key={index} className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                <img src={item.photo || "/placeholder.jpg"} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-grow min-w-0">
                <h4 className="font-medium truncate">{item.name}</h4>
                <p className="text-sm text-navy/60">₹{item.price} × {item.quantity}</p>
              </div>
              <div className="text-right">
                <p className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
          {order.orderItems.length > 2 && (
            <p className="text-sm text-navy/60">And {order.orderItems.length - 2} more item(s)</p>
          )}
        </div>
      </div>
    </CardContent>
    <CardFooter className="bg-gray-50 flex justify-end">
      <Link to={`/orders/${order._id}`}><Button>View Details</Button></Link>
    </CardFooter>
  </Card>
);

const Orders = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateField, setDateField] = useState<"createdAt" | "updatedAt">("createdAt");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortDir, setSortDir] = useState<"newest" | "oldest">("newest");

  const { data: allOrdersData, isLoading: allOrdersLoading } = useMyOrdersQuery(undefined, { skip: !user || activeTab !== "all" });
  const { data: pendingOrdersData, isLoading: pendingOrdersLoading } = useGetMyPendingOrdersQuery(undefined, { skip: !user || activeTab !== "pending" });
  const { data: completedOrdersData, isLoading: completedOrdersLoading } = useGetMyCompletedOrdersQuery(undefined, { skip: !user || activeTab !== "completed" });

  const data = activeTab === "all" ? allOrdersData : activeTab === "pending" ? pendingOrdersData : completedOrdersData;
  const isLoading = activeTab === "all" ? allOrdersLoading : activeTab === "pending" ? pendingOrdersLoading : completedOrdersLoading;

  const filteredOrders = useMemo(() => {
    const orders = data?.orders || [];
    const q = search.trim().toLowerCase();
    const from = dateFrom ? new Date(dateFrom).getTime() : null;
    const to = dateTo ? new Date(dateTo).getTime() + 24 * 60 * 60 * 1000 - 1 : null;

    let list = orders.filter((o: any) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      const ts = Date.parse(o[dateField]);
      if (from !== null && ts < from) return false;
      if (to !== null && ts > to) return false;
      if (!q) return true;
      return (
        o._id.toLowerCase().includes(q) ||
        o.orderItems.some((i: any) => i.name?.toLowerCase().includes(q))
      );
    });
    list = [...list].sort((a: any, b: any) => {
      const dir = sortDir === "newest" ? -1 : 1;
      return (Date.parse(a.createdAt) - Date.parse(b.createdAt)) * dir;
    });
    return list;
  }, [data, search, statusFilter, dateField, dateFrom, dateTo, sortDir]);

  const handleTabChange = (tab: string) => { setActiveTab(tab); setCurrentPage(1); };
  const resetFilters = () => {
    setSearch(""); setStatusFilter("all"); setDateFrom(""); setDateTo(""); setSortDir("newest"); setCurrentPage(1);
  };
  const hasFilters = search || statusFilter !== "all" || dateFrom || dateTo || sortDir !== "newest";

  if (!user) {
    return (
      <div className="container mx-auto px-6 py-12 flex flex-col items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-semibold mb-2">Please Login to View Orders</h2>
          <p className="text-navy/70 mb-6">You need to be logged in to view your orders.</p>
          <Button onClick={() => navigate("/login")} className="bg-terracotta hover:bg-terracotta/90">Login</Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div className="container mx-auto px-6 py-12 flex items-center justify-center"><Loader className="animate-spin" size={32} /></div>;
  }

  const totalPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);
  const currentOrders = filteredOrders.slice((currentPage - 1) * ORDERS_PER_PAGE, currentPage * ORDERS_PER_PAGE);
  const rawCount = (data?.orders || []).length;

  const filterBar = (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div className="relative lg:col-span-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by order ID or product name..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="pl-9" />
      </div>
      <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
        <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="Processing">Processing</SelectItem>
          <SelectItem value="Shipped">Shipped</SelectItem>
          <SelectItem value="Delivered">Delivered</SelectItem>
        </SelectContent>
      </Select>
      <Select value={sortDir} onValueChange={(v) => setSortDir(v as any)}>
        <SelectTrigger><SelectValue placeholder="Sort" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Newest first</SelectItem>
          <SelectItem value="oldest">Oldest first</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2 lg:col-span-2">
        <Select value={dateField} onValueChange={(v) => setDateField(v as any)}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Ordered on</SelectItem>
            <SelectItem value="updatedAt">Updated on</SelectItem>
          </SelectContent>
        </Select>
        <Input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }} className="flex-1" />
        <span className="text-muted-foreground text-sm">to</span>
        <Input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }} className="flex-1" />
      </div>
      {hasFilters && (
        <div className="md:col-span-2 lg:col-span-4">
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <X className="h-4 w-4 mr-1" />Clear all filters
          </Button>
        </div>
      )}
    </div>
  );

  const renderList = () => {
    if (rawCount === 0) {
      return (
        <div className="text-center py-16">
          <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-serif font-semibold mb-2">No Orders Yet</h2>
          <p className="text-navy/70 mb-6">
            {activeTab === "all" ? "You haven't placed any orders yet." : activeTab === "pending" ? "You don't have any pending orders." : "You don't have any completed orders."}
          </p>
          <Button onClick={() => navigate("/products")} className="bg-terracotta hover:bg-terracotta/90">Shop Now</Button>
        </div>
      );
    }
    if (currentOrders.length === 0) {
      return <div className="text-center py-12 text-muted-foreground">No orders match your filters.</div>;
    }
    return (
      <>
        <div className="grid grid-cols-1 gap-6">
          {currentOrders.map((order: any) => <OrderCard key={order._id} order={order} />)}
        </div>
        <TablePagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      </>
    );
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-6 text-center">My Orders</h1>

      <Tabs defaultValue="all" className="mb-8" value={activeTab} onValueChange={handleTabChange}>
        <div className="flex justify-center">
          <TabsList className="grid w-full max-w-md grid-cols-1 sm:grid-cols-3 h-auto sm:h-10 gap-1 sm:gap-0">
            <TabsTrigger value="all" className="text-xs sm:text-sm whitespace-nowrap">All Orders</TabsTrigger>
            <TabsTrigger value="pending" className="text-xs sm:text-sm whitespace-nowrap">Payment Pending</TabsTrigger>
            <TabsTrigger value="completed" className="text-xs sm:text-sm whitespace-nowrap">Delivered</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="all" className="mt-6">{filterBar}{renderList()}</TabsContent>
        <TabsContent value="pending" className="mt-6">{filterBar}{renderList()}</TabsContent>
        <TabsContent value="completed" className="mt-6">{filterBar}{renderList()}</TabsContent>
      </Tabs>
    </div>
  );
};

export default Orders;
