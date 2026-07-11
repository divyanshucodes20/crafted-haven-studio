
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useAllUsersQuery, useDeleteUserMutation, useSendOneCustomerEmailMutation, useSendBulkEmailMutation } from "@/redux/api/userAPI";
import { RootState } from "@/redux/store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, Mail, Trash, Users, Search, X } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/types/types";
import { SortableHead, SortState, compareValues, toggleSort } from "@/components/admin/SortableHead";
import { TablePagination } from "@/components/admin/TablePagination";

const USERS_PER_PAGE = 7;
type SortKey = "_id" | "name" | "email" | "contactNumber" | "gender" | "createdAt";
const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

const Customers = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useAllUsersQuery();
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "createdAt", dir: "desc" });

  // Email state
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [isBulkEmailDialogOpen, setIsBulkEmailDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const [sendOneEmail, { isLoading: isSendingEmail }] = useSendOneCustomerEmailMutation();
  const [sendBulkEmail, { isLoading: isSendingBulkEmail }] = useSendBulkEmailMutation();

  const customers = useMemo(
    () => (data?.users || []).filter((u) => u.role !== "admin"),
    [data]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = customers.filter((c) => {
      if (genderFilter !== "all" && c.gender !== genderFilter) return false;
      if (!q) return true;
      return (
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c._id.toLowerCase().includes(q) ||
        c.contactNumber?.toLowerCase().includes(q)
      );
    });
    if (sort) {
      const dir = sort.dir === "asc" ? 1 : -1;
      list = [...list].sort((a: any, b: any) => compareValues(a[sort.key], b[sort.key]) * dir);
    }
    return list;
  }, [customers, search, genderFilter, sort]);

  const totalPages = Math.ceil(filtered.length / USERS_PER_PAGE);
  const currentUsers = filtered.slice((currentPage - 1) * USERS_PER_PAGE, currentPage * USERS_PER_PAGE);

  const onSort = (k: SortKey) => { setSort((s) => toggleSort(s, k)); setCurrentPage(1); };
  const resetFilters = () => { setSearch(""); setGenderFilter("all"); setCurrentPage(1); };

  const handleEmailClick = (u: any) => { setSelectedUser(u); setIsEmailDialogOpen(true); };

  const handleSendEmail = async () => {
    if (!subject.trim() || !message.trim()) { toast.error("Please complete all fields"); return; }
    try {
      await sendOneEmail({ email: selectedUser.email, userName: selectedUser.name, subject, message }).unwrap();
      toast.success(`Email sent to ${selectedUser.name}`);
      setIsEmailDialogOpen(false); resetEmailForm();
    } catch { toast.error("Failed to send email"); }
  };

  const handleSendBulkEmail = async () => {
    if (!subject.trim() || !message.trim() || selectedUsers.length === 0) {
      toast.error("Please complete all fields and select at least one user"); return;
    }
    try {
      const emails = selectAll
        ? customers.map((c) => c.email)
        : customers.filter((c) => selectedUsers.includes(c._id)).map((c) => c.email);
      await sendBulkEmail({ emails, subject, message }).unwrap();
      toast.success(`Email sent to ${emails.length} customers`);
      setIsBulkEmailDialogOpen(false); resetEmailForm();
    } catch { toast.error("Failed to send emails"); }
  };

  const resetEmailForm = () => { setSubject(""); setMessage(""); setSelectedUsers([]); setSelectAll(false); };
  const handleUserCheckboxChange = (userId: string) =>
    setSelectedUsers((prev) => prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]);
  const handleSelectAllChange = () => {
    setSelectAll(!selectAll);
    setSelectedUsers(selectAll ? [] : customers.map((c) => c._id));
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><Loader className="animate-spin h-8 w-8 text-terracotta" /></div>;
  }
  if (!data || error) {
    return <div className="text-red-500 p-4 bg-red-50 rounded-md">Error loading user data. Please try again later.</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Customer Management</h1>
      <p className="text-gray-500">Manage customer accounts</p>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle>All Customers</CardTitle>
          <Button onClick={() => setIsBulkEmailDialogOpen(true)} className="flex items-center gap-2">
            <Mail className="h-4 w-4" /><span>Bulk Email</span>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by name, email, ID or phone..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="pl-9" />
            </div>
            <Select value={genderFilter} onValueChange={(v) => { setGenderFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="md:w-40"><SelectValue placeholder="Gender" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All genders</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {(search || genderFilter !== "all") && (
              <Button variant="ghost" size="sm" onClick={resetFilters}><X className="h-4 w-4 mr-1" />Clear</Button>
            )}
          </div>

          <div className="w-full overflow-x-auto rounded-md border">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Avatar</TableHead>
                  <SortableHead sortKey="_id" label="User ID" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="name" label="Name" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="email" label="Email" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="contactNumber" label="Contact" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="gender" label="Gender" sort={sort} onSort={onSort} />
                  <SortableHead sortKey="createdAt" label="Joined" sort={sort} onSort={onSort} />
                  <TableHead className="w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentUsers.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No customers match.</TableCell></TableRow>
                ) : currentUsers.map((cust) => (
                  <TableRow key={cust._id}>
                    <TableCell>
                      <Avatar>
                        <AvatarImage src={cust.photo} />
                        <AvatarFallback>{cust.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="font-mono text-xs whitespace-nowrap">{cust._id}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap">{cust.name}</TableCell>
                    <TableCell className="whitespace-nowrap">{cust.email}</TableCell>
                    <TableCell className="whitespace-nowrap">{cust.contactNumber}</TableCell>
                    <TableCell className="capitalize">{cust.gender}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{fmtDate((cust as any).createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" title="Send Email" onClick={() => handleEmailClick(cust)}>
                          <Mail className="h-4 w-4" />
                        </Button>
                        <DeleteUserButton userId={cust._id} adminId={user?._id || ""} />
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

      
      {/* Single Email Dialog */}
      <Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send Email to {selectedUser?.name}</DialogTitle>
            <DialogDescription>
              Compose a personalized email to send to this customer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your message here..."
                className="min-h-32"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEmailDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSendEmail} 
              disabled={isSendingEmail || !subject.trim() || !message.trim()}
              className="gap-2"
            >
              {isSendingEmail && <Loader className="h-4 w-4 animate-spin" />}
              Send Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Bulk Email Dialog */}
      <Dialog open={isBulkEmailDialogOpen} onOpenChange={setIsBulkEmailDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Send Bulk Email</DialogTitle>
            <DialogDescription>
              Send an email to multiple customers at once.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bulk-subject">Subject</Label>
              <Input
                id="bulk-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bulk-message">Message</Label>
              <Textarea
                id="bulk-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your message here..."
                className="min-h-32"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 mb-4">
                <Checkbox 
                  id="select-all" 
                  checked={selectAll}
                  onCheckedChange={handleSelectAllChange}
                />
                <Label htmlFor="select-all" className="font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Select All Customers
                </Label>
              </div>
              
              {!selectAll && (
                <div className="max-h-60 overflow-y-auto border rounded-md p-2">
                  <Label className="block mb-2">Select Recipients:</Label>
                  {customers.map((customer) => (
                    <div key={customer._id} className="flex items-center space-x-2 py-2 border-b last:border-0">
                      <Checkbox 
                        id={customer._id}
                        checked={selectedUsers.includes(customer._id)}
                        onCheckedChange={() => handleUserCheckboxChange(customer._id)}
                      />
                      <Label htmlFor={customer._id} className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={customer.photo} />
                          <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{customer.name}</span>
                        <span className="text-gray-500 text-sm">({customer.email})</span>
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBulkEmailDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSendBulkEmail} 
              disabled={isSendingBulkEmail || !subject.trim() || !message.trim() || (!selectAll && selectedUsers.length === 0)}
              className="gap-2"
            >
              {isSendingBulkEmail && <Loader className="h-4 w-4 animate-spin" />}
              {selectAll ? 'Send to All' : `Send to ${selectedUsers.length} Users`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// User Delete Button with Confirmation Dialog
const DeleteUserButton = ({ userId, adminId }: { userId: string; adminId: string }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteUser, { isLoading }] = useDeleteUserMutation();

  const handleDelete = async () => {
    try {
      const res=await deleteUser({ userId}).unwrap();
      toast.success(res.message||"User deleted successfully");
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(error.data.message||"Failed to delete user");
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        size="sm" 
        className="text-red-500 hover:bg-red-50"
        onClick={() => setIsDialogOpen(true)}
      >
        <Trash className="h-4 w-4" />
      </Button>

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user? All associated data will be removed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              className="bg-red-500 hover:bg-red-600"
              disabled={isLoading}
            >
              {isLoading ? <Loader className="h-4 w-4 animate-spin mr-2" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Customers;
