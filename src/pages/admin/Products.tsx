import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useAllProductsQuery } from "@/redux/api/productAPI";
import { RootState } from "@/redux/store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Loader, Pencil, Trash, Search, X } from "lucide-react";
import DeleteProductDialog from "@/components/admin/DeleteProductDialog";
import { SortableHead, SortState, compareValues, toggleSort } from "@/components/admin/SortableHead";
import { TablePagination } from "@/components/admin/TablePagination";

const PRODUCTS_PER_PAGE = 7;
type SortKey = "_id" | "name" | "price" | "isCustomized" | "createdAt" | "updatedAt";
const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

const Products = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useAllProductsQuery();
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "createdAt", dir: "desc" });

  const products = data?.products || [];

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.categories?.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (categoryFilter !== "all" && !(p.categories || []).includes(categoryFilter)) return false;
      if (typeFilter === "custom" && !p.isCustomized) return false;
      if (typeFilter === "standard" && p.isCustomized) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p._id.toLowerCase().includes(q);
    });
    if (sort) {
      const dir = sort.dir === "asc" ? 1 : -1;
      list = [...list].sort((a: any, b: any) => compareValues(a[sort.key], b[sort.key]) * dir);
    }
    return list;
  }, [products, search, categoryFilter, typeFilter, sort]);

  const totalPages = Math.ceil(filtered.length / PRODUCTS_PER_PAGE);
  const currentProducts = filtered.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE);
  const onSort = (k: SortKey) => { setSort((s) => toggleSort(s, k)); setCurrentPage(1); };
  const resetFilters = () => { setSearch(""); setCategoryFilter("all"); setTypeFilter("all"); setCurrentPage(1); };

  if (isLoading) return <div className="flex items-center justify-center h-96"><Loader className="animate-spin h-8 w-8 text-terracotta" /></div>;
  if (!data || error) return <div className="text-red-500 p-4 bg-red-50 rounded-md">Error loading product data.</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Products Management</h1>
      <p className="text-gray-500">Manage your product inventory</p>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle>All Products</CardTitle>
          <Link to="/admin/products/new"><Button>Add New Product</Button></Link>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by name or ID..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="pl-9" />
            </div>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="md:w-44"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="md:w-40"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="custom">Customizable</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
              </SelectContent>
            </Select>
            {(search || categoryFilter !== "all" || typeFilter !== "all") && (
              <Button variant="ghost" size="sm" onClick={resetFilters}><X className="h-4 w-4 mr-1" />Clear</Button>
            )}
          </div>

          <div className="w-full overflow-x-auto rounded-md border">
            <Table className="min-w-[1000px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Image</TableHead>
                  <SortableHead sortKey="_id" label="Product ID" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="name" label="Name" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="price" label="Price" sort={sort} onSort={onSort} />
                  <TableHead>Categories</TableHead>
                  <SortableHead sortKey="isCustomized" label="Type" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="createdAt" label="Added" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="updatedAt" label="Updated" sort={sort} onSort={onSort} />
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentProducts.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No products match.</TableCell></TableRow>
                ) : currentProducts.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <img src={product.photos[0]?.url} alt={product.name} className="h-12 w-12 object-cover rounded" />
                    </TableCell>
                    <TableCell className="font-mono text-xs whitespace-nowrap">{product._id}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>₹{product.price}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {product.categories?.map((c, i) => <Badge key={i} variant="outline" className="capitalize">{c}</Badge>)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {product.isCustomized ? <Badge className="bg-terracotta">Customizable</Badge> : <Badge variant="outline">Standard</Badge>}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{fmtDate(product.createdAt)}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{fmtDate(product.updatedAt)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Link to={`/admin/products/${product._id}`}>
                          <Button variant="outline" size="sm"><Pencil className="h-4 w-4" /></Button>
                        </Link>
                        <ProductDeleteButton productId={product._id} userId={user?._id || ""} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <TablePagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
        </CardContent>
      </Card>
    </div>
  );
};

const ProductDeleteButton = ({ productId, userId }: { productId: string; userId: string }) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setIsConfirmOpen(true)}>
        <Trash className="h-4 w-4" />
      </Button>
      <DeleteProductDialog isOpen={isConfirmOpen} onClose={() => setIsConfirmOpen(false)} productId={productId} userId={userId} />
    </>
  );
};

export default Products;
