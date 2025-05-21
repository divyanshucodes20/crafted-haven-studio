
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useAllProductsQuery } from "@/redux/api/productAPI";
import { RootState } from "@/redux/store";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Loader, Pencil, Trash } from "lucide-react";
import DeleteProductDialog from "@/components/admin/DeleteProductDialog";

const PRODUCTS_PER_PAGE = 10;

const Products = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useAllProductsQuery(user?._id || "");
  const [currentPage, setCurrentPage] = useState(1);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }

  if (!data || error) {
    return (
      <div className="text-red-500 p-4 bg-red-50 rounded-md">
        Error loading product data. Please try again later.
      </div>
    );
  }

  const { products } = data;
  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
  
  // Get current page products
  const indexOfLastProduct = currentPage * PRODUCTS_PER_PAGE;
  const indexOfFirstProduct = indexOfLastProduct - PRODUCTS_PER_PAGE;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Generate page numbers
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pageNumbers.push(i);
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      pageNumbers.push("ellipsis");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Products Management</h1>
      <p className="text-gray-500">Manage your product inventory</p>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Products</CardTitle>
          <Link to="/admin/products/new">
            <Button>Add New Product</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Categories</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentProducts.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <img
                        src={product.photos[0]?.url}
                        alt={product.name}
                        className="h-12 w-12 object-cover rounded"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>₹{product.price}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {product.categories?.map((category, idx) => (
                          <Badge key={idx} variant="outline" className="capitalize">{category}</Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {product.isCustomized ? 
                        <Badge className="bg-terracotta">Customizable</Badge> : 
                        <Badge variant="outline">Standard</Badge>
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Link to={`/admin/products/${product._id}`}>
                          <Button variant="outline" size="sm">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <ProductDeleteButton productId={product._id} userId={user?._id || ""} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>

                {pageNumbers.map((pageNumber, index) => (
                  <React.Fragment key={index}>
                    {pageNumber === "ellipsis" ? (
                      <PaginationItem>
                        <span className="px-4 py-2">...</span>
                      </PaginationItem>
                    ) : (
                      <PaginationItem>
                        <PaginationLink
                          onClick={() => handlePageChange(pageNumber as number)}
                          isActive={currentPage === pageNumber}
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    )}
                  </React.Fragment>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Product Delete Button Component with Confirmation Dialog
const ProductDeleteButton = ({ productId, userId }: { productId: string; userId: string }) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  
  return (
    <>
      <Button variant="outline" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setIsConfirmOpen(true)}>
        <Trash className="h-4 w-4" />
      </Button>
      
      <DeleteProductDialog 
        isOpen={isConfirmOpen} 
        onClose={() => setIsConfirmOpen(false)} 
        productId={productId} 
        userId={userId}
      />
    </>
  );
};

export default Products;
