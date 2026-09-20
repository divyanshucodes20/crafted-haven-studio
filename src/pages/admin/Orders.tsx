import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  useAllOrdersQuery,
  useGetNonPaymentOrdersQuery,
  useGetAdminCompletedOrdersQuery,
} from "@/redux/api/orderAPI";
import { RootState } from "@/redux/store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Loader, Pencil, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Order } from "@/types/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SortableHead, SortState, compareValues, toggleSort } from "@/components/admin/SortableHead";
import { TablePagination } from "@/components/admin/TablePagination";

const ORDERS_PER_PAGE = 7;

type SortKey = "_id" | "user" | "total" | "discount" | "quantity" | "status" | "paymentStatus" | "createdAt" | "milestoneAt";

const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

const milestoneLabel = (order: Order) => {
  const paid = order.paymentStatus === "Completed";
  if (order.status === "Delivered") return `Delivered · ${fmtDate(order.updatedAt)}`;
  if (order.status === "Shipped") return `Shipped · ${fmtDate(order.updatedAt)}`;
  if (paid) return `Paid · ${fmtDate(order.updatedAt)}`;
  return `Updated · ${fmtDate(order.updatedAt)}`;
};

const Orders = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "createdAt", dir: "desc" });

  const { data: allOrdersData, isLoading: allOrdersLoading } = useAllOrdersQuery(undefined, {
    skip: !user || activeTab !== "all",
  });
  const { data: pendingOrdersData, isLoading: pendingOrdersLoading } = useGetNonPaymentOrdersQuery(undefined, {
    skip: !user || activeTab !== "pending",
  });
  const { data: completedOrdersData, isLoading: completedOrdersLoading } = useGetAdminCompletedOrdersQuery(undefined, {
    skip: !user || activeTab !== "completed",
  });

  const data = activeTab === "all" ? allOrdersData : activeTab === "pending" ? pendingOrdersData : completedOrdersData;
  const isLoading = activeTab === "all" ? allOrdersLoading : activeTab === "pending" ? pendingOrdersLoading : completedOrdersLoading;

  const calculateTotalQuantity = (order: Order): number =>
    order.orderItems.reduce((total, item) => total + item.quantity, 0);

  const filteredOrders = useMemo(() => {
    const orders = data?.orders || [];
    const q = search.trim().toLowerCase();
    let list = orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        o._id.toLowerCase().includes(q) ||
        o.user?.name?.toLowerCase().includes(q) ||
        o.orderItems.some((i) => i.name?.toLowerCase().includes(q))
      );
    });

    if (sort) {
      const dir = sort.dir === "asc" ? 1 : -1;
      list = [...list].sort((a, b) => {
        let av: any, bv: any;
        switch (sort.key) {
          case "user": av = a.user?.name; bv = b.user?.name; break;
          case "total": av = a.total; bv = b.total; break;
          case "discount": av = a.discount; bv = b.discount; break;
          case "quantity": av = calculateTotalQuantity(a); bv = calculateTotalQuantity(b); break;
          case "status": av = a.status; bv = b.status; break;
          case "paymentStatus": av = a.paymentStatus; bv = b.paymentStatus; break;
          case "createdAt": av = a.createdAt; bv = b.createdAt; break;
          case "milestoneAt": av = a.updatedAt; bv = b.updatedAt; break;
          default: av = a._id; bv = b._id;
        }
        return compareValues(av, bv) * dir;
      });
    }
    return list;
  }, [data, search, statusFilter, paymentFilter, sort]);

  const totalPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);
  const currentOrders = filteredOrders.slice((currentPage - 1) * ORDERS_PER_PAGE, currentPage * ORDERS_PER_PAGE);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };
  const onSort = (key: SortKey) => { setSort((s) => toggleSort(s, key)); setCurrentPage(1); };
  const resetFilters = () => { setSearch(""); setStatusFilter("all"); setPaymentFilter("all"); setCurrentPage(1); };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }
  if (!data || !data.orders) {
    return <div className="text-red-500 p-4 bg-red-50 rounded-md">Error loading order data.</div>;
  }

  const renderTable = (title: string) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by order ID, customer or product..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
            <SelectTrigger className="md:w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Processing">Processing</SelectItem>
              <SelectItem value="Shipped">Shipped</SelectItem>
              <SelectItem value="Delivered">Delivered</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={paymentFilter} onValueChange={(v) => { setPaymentFilter(v); setCurrentPage(1); }}>
            <SelectTrigger className="md:w-40"><SelectValue placeholder="Payment" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          {(search || statusFilter !== "all" || paymentFilter !== "all") && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-4 w-4 mr-1" /> Clear
            </Button>
          )}
        </div>

        <div className="w-full overflow-x-auto rounded-md border">
          <Table className="min-w-[1100px]">
            <TableHeader>
              <TableRow>
                <SortableHead sortKey="_id" label="Order ID" sort={sort} onSort={onSort} />
                <SortableHead sortKey="user" label="User" sort={sort} onSort={onSort} />
                <SortableHead sortKey="total" label="Amount" sort={sort} onSort={onSort} />
                <SortableHead sortKey="discount" label="Discount" sort={sort} onSort={onSort} />
                <SortableHead sortKey="quantity" label="Qty" sort={sort} onSort={onSort} />
                <SortableHead sortKey="status" label="Status" sort={sort} onSort={onSort} />
                <SortableHead sortKey="paymentStatus" label="Payment" sort={sort} onSort={onSort} />
                <SortableHead sortKey="createdAt" label="Ordered" sort={sort} onSort={onSort} />
                <SortableHead sortKey="milestoneAt" label="Milestone" sort={sort} onSort={onSort} />
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentOrders.length === 0 ? (
                <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">No orders match your filters.</TableCell></TableRow>
              ) : currentOrders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-mono text-xs whitespace-nowrap">{order._id}</TableCell>
                  <TableCell className="whitespace-nowrap">{order.user?.name}</TableCell>
                  <TableCell className="whitespace-nowrap">₹{order.total.toFixed(2)}</TableCell>
                  <TableCell className="whitespace-nowrap">₹{order.discount.toFixed(2)}</TableCell>
                  <TableCell>{calculateTotalQuantity(order)}</TableCell>
                  <TableCell>
                    <Badge className={
                      order.status === "Processing" ? "bg-yellow-100 text-yellow-800"
                      : order.status === "Shipped" ? "bg-blue-100 text-blue-800"
                      : order.status === "Cancelled" ? "bg-red-100 text-red-800"
                      : "bg-green-100 text-green-800"
                    }>{order.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={order.paymentStatus === "Pending" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}>
                      {order.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{fmtDate(order.createdAt)}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{milestoneLabel(order)}</TableCell>
                  <TableCell>
                    <Link to={`/admin/orders/${order._id}`}>
                      <Button variant="outline" size="sm"><Pencil className="h-4 w-4" /></Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <TablePagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold mb-6">Orders Management</h1>
      <Tabs defaultValue="all" value={activeTab} onValueChange={handleTabChange} className="mb-8">
        <div className="flex justify-start">
          <TabsList className="grid grid-cols-3 w-full max-w-md">
            <TabsTrigger value="all">Pending</TabsTrigger>
            <TabsTrigger value="pending">Payment Pending</TabsTrigger>
            <TabsTrigger value="completed">Delivered</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="all" className="mt-6">{renderTable("All Orders")}</TabsContent>
        <TabsContent value="pending" className="mt-6">{renderTable("Payment Pending Orders")}</TabsContent>
        <TabsContent value="completed" className="mt-6">{renderTable("Delivered Orders")}</TabsContent>
      </Tabs>
    </div>
  );
};

export default Orders;
