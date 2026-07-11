import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, Pencil, Plus, Trash, Search, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useNewCouponMutation, useGetAllCouponsQuery, useUpdateCouponMutation, useDeleteCouponMutation } from "@/redux/api/couponAPI";
import { SortableHead, SortState, compareValues, toggleSort } from "@/components/admin/SortableHead";
import { TablePagination } from "@/components/admin/TablePagination";

const ITEMS_PER_PAGE = 7;
type SortKey = "_id" | "code" | "amount" | "createdAt";
const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

const formSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters"),
  amount: z.coerce.number().min(1, "Amount must be at least 1"),
});

const Coupons = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading: isLoadingCoupons } = useGetAllCouponsQuery();
  const [newCoupon, { isLoading: isCreating }] = useNewCouponMutation();
  const [updateCoupon, { isLoading: isUpdating }] = useUpdateCouponMutation();
  const [deleteCoupon, { isLoading: isDeleting }] = useDeleteCouponMutation();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "createdAt", dir: "desc" });
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
      amount: 0,
    },
  });

  const editForm = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
      amount: 0,
    },
  });
  
  const onAddSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await newCoupon({
        body: {
          code: values.code,
          amount: values.amount,
        },
      }).unwrap();
      
      setIsAddDialogOpen(false);
      form.reset();
      
      // Use the backend message if available
      toast.success(response.message || "Coupon added successfully");
    } catch (error: any) {
      toast.error(error.data?.message || "Failed to add coupon");
    }
  };
  
  const onEditSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await updateCoupon({
        id: selectedCoupon._id,
        body: {
          code: values.code,
          amount: values.amount
        },
      }).unwrap();
      
      setIsEditDialogOpen(false);
      
      // Use the backend message if available
      toast.success(response.message || "Coupon updated successfully");
    } catch (error: any) {
      toast.error(error.data?.message || "Failed to update coupon");
    }
  };
  
  const handleDelete = async () => {
    try {
      const response = await deleteCoupon({
        couponId: selectedCoupon._id,
      }).unwrap();
      setIsDeleteDialogOpen(false);
      
      // Use the backend message if available
      toast.success(response.message || "Coupon deleted successfully");
    } catch (error: any) {
      toast.error(error.data?.message || "Failed to delete coupon");
    }
  };
  
  const handleEditClick = (coupon: any) => {
    setSelectedCoupon(coupon);
    editForm.setValue("code", coupon.code);
    editForm.setValue("amount", coupon.amount);
    setIsEditDialogOpen(true);
  };
  
  const handleDeleteClick = (coupon: any) => {
    setSelectedCoupon(coupon);
    setIsDeleteDialogOpen(true);
  };

  // Filter, sort & paginate
  const allCoupons = data?.coupons || [];
  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = allCoupons.filter((c) =>
      !q || c.code.toLowerCase().includes(q) || c._id.toLowerCase().includes(q)
    );
    if (sort) {
      const dir = sort.dir === "asc" ? 1 : -1;
      list = [...list].sort((a: any, b: any) => compareValues(a[sort.key], b[sort.key]) * dir);
    }
    return list;
  }, [allCoupons, search, sort]);
  const totalPages = Math.ceil(filteredCoupons.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCoupons = filteredCoupons.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const onSort = (k: SortKey) => { setSort((s) => toggleSort(s, k)); setCurrentPage(1); };

  if (isLoadingCoupons) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="h-8 w-8 animate-spin text-terracotta" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Coupon Management</h1>
      <p className="text-gray-500">Create and manage discount coupons</p>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Coupons</CardTitle>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add New Coupon
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Coupon ID</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCoupons.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No coupons found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCoupons.map((coupon) => (
                    <TableRow key={coupon._id}>
                      <TableCell className="font-mono text-xs">{coupon._id}</TableCell>
                      <TableCell className="font-medium">{coupon.code}</TableCell>
                      <TableCell>{coupon.amount}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditClick(coupon)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-red-500 hover:bg-red-50"
                            onClick={() => handleDeleteClick(coupon)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                
                {[...Array(totalPages)].map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      onClick={() => setCurrentPage(i + 1)} 
                      isActive={currentPage === i + 1}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                
                <PaginationItem>
                  <PaginationNext
                    onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </CardContent>
      </Card>
      
      {/* Add Coupon Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Coupon</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAddSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coupon Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., SUMMER10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount Amount</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                  Add Coupon
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Edit Coupon Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coupon Code</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount Amount</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                  Update Coupon
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Coupon</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this coupon? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
              disabled={isDeleting}
            >
              {isDeleting ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Coupons;
