import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useProductDetailsQuery, useUpdateProductMutation } from "@/redux/api/productAPI";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader, Weight, X } from "lucide-react";
import { toast } from "sonner";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import DeleteProductDialog from "@/components/admin/DeleteProductDialog";

// Form validation schema
const productSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  weightInKg: z.coerce.number().min(0.01, "Weight must be greater than 0"),
});

type ProductFormValues = z.infer<typeof productSchema>;

const ProductEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const { data: productData, isLoading: isProductLoading } = useProductDetailsQuery(id || "");
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Initialize form with react-hook-form
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: productData?.product.name || "",
      description: productData?.product.description || "",
      price: productData?.product.price || 0,
      category: productData?.product.category || "",
      weightInKg: productData?.product.weight || 0,
    },
    values: {
      name: productData?.product.name || "",
      description: productData?.product.description || "",
      price: productData?.product.price || 0,
      category: productData?.product.category || "",
      weightInKg: productData?.product.weight || 0,
    }
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedImages([...selectedImages, ...filesArray]);
      
      const newPreviewUrls = filesArray.map(file => URL.createObjectURL(file));
      setPreviewImages([...previewImages, ...newPreviewUrls]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
    
    // Revoke the object URL to free memory
    URL.revokeObjectURL(previewImages[index]);
    setPreviewImages(previewImages.filter((_, i) => i !== index));
  };

  const onSubmit = async (values: ProductFormValues) => {
    if (!user?._id || !id) {
      toast.error("User information or product ID missing");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("description", values.description);
      formData.append("price", values.price.toString());
      formData.append("category", values.category);
      formData.append("weight", values.weightInKg.toString());
      
      selectedImages.forEach(image => {
        formData.append("photos", image);
      });

      await updateProduct({
        userId: user._id,
        productId: id,
        formData
      }).unwrap();
      
      toast.success("Product updated successfully");
    } catch (error) {
      toast.error("Failed to update product");
      console.error(error);
    }
  };

  if (isProductLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }

  if (!productData) {
    return (
      <div className="text-red-500 p-4 bg-red-50 rounded-md">
        Product not found or error loading product data.
      </div>
    );
  }

  const { product } = productData;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Edit Product</h1>
          <p className="text-gray-500">Update your product information</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/admin/products")}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
            Delete Product
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Preview Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Product Preview</CardTitle>
            <CardDescription>ID: {product._id}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-md">
              <img 
                src={product.photos[0]?.url} 
                alt={product.name}
                className="object-cover w-full h-full" 
              />
            </div>
            <div>
              <h3 className="font-medium">{product.name}</h3>
              <p className="text-2xl font-bold mt-1">₹{product.price}</p>
              <p className="text-sm text-gray-500 mt-1 capitalize">{product.category}</p>
            </div>
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Product Information</CardTitle>
            <CardDescription>Update the product details below</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="weightInKg"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight In Kg</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter category" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div>
                  <FormLabel>Product Images</FormLabel>
                  <div className="mt-2">
                    <Input
                      id="product-images"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                    />
                  </div>
                  
                  {/* Existing product images */}
                  {product.photos.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500 mb-2">Current Images</p>
                      <div className="grid grid-cols-3 gap-4">
                        {product.photos.map((photo, index) => (
                          <div key={index} className="relative aspect-square rounded-md overflow-hidden">
                            <img
                              src={photo.url}
                              alt={`Product ${index + 1}`}
                              className="object-cover w-full h-full"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* New image previews */}
                  {previewImages.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500 mb-2">New Images</p>
                      <div className="grid grid-cols-3 gap-4">
                        {previewImages.map((preview, index) => (
                          <div key={index} className="relative aspect-square rounded-md overflow-hidden group">
                            <img
                              src={preview}
                              alt={`New upload ${index + 1}`}
                              className="object-cover w-full h-full"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-1 right-1 bg-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <Button type="submit" className="w-full" disabled={isUpdating}>
                  {isUpdating ? <Loader className="h-4 w-4 animate-spin mr-2" /> : null}
                  Update Product
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <DeleteProductDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        productId={id || ""}
        userId={user?._id || ""}
      />
    </div>
  );
};

export default ProductEdit;
