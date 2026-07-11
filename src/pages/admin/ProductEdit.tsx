
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useProductDetailsQuery, useUpdateProductMutation, useCategoriesQuery } from "@/redux/api/productAPI";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader, X, Check } from "lucide-react";
import { toast } from "sonner";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import DeleteProductDialog from "@/components/admin/DeleteProductDialog";
import { fmtDate } from "@/utils/formatDate";

// Form validation schema
const productSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  // weightInKg: z.coerce.number().min(0.01, "Weight must be greater than 0"),
  isCustomized: z.boolean().default(false),
  categories: z.array(z.string()).min(1, "Select at least one category"),
});

type ProductFormValues = z.infer<typeof productSchema>;

const ProductEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const { data: productData, isLoading: isProductLoading } = useProductDetailsQuery(id || "");
  const { data: categoriesData, isLoading: isLoadingCategories } = useCategoriesQuery("");
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState<string>("");
  
  // Initialize form with react-hook-form
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      // weightInKg: 0,
      isCustomized: false,
      categories: [],
    },
    values: productData ? {
      name: productData.product.name || "",
      description: productData.product.description || "",
      price: productData.product.price || 0,
      // weightInKg: productData.product.weight || 0,
      isCustomized: productData.product.isCustomized || false,
      categories: productData.product.categories || [],
    } : undefined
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

  const handleAddNewCategory = () => {
    if (newCategory.trim() && !form.getValues("categories").includes(newCategory.trim())) {
      const updatedCategories = [...form.getValues("categories"), newCategory.trim()];
      form.setValue("categories", updatedCategories);
      setNewCategory("");
    }
  };

  const handleRemoveCategory = (category: string) => {
    const updatedCategories = form.getValues("categories").filter(c => c !== category);
    form.setValue("categories", updatedCategories);
  };

  const toggleCategory = (category: string) => {
    const currentCategories = form.getValues("categories");
    if (currentCategories.includes(category)) {
      handleRemoveCategory(category);
    } else {
      form.setValue("categories", [...currentCategories, category]);
    }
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
      // formData.append("weight", values.weightInKg.toString());
      formData.append("isCustomized", values.isCustomized.toString());
      
      // Append each category separately
      values.categories.forEach(category => {
        formData.append("categories", category);
      });
      
      selectedImages.forEach(image => {
        formData.append("photos", image);
      });

      const response = await updateProduct({
        productId: id,
        formData
      }).unwrap();
      
      // Use the backend message if available
      toast.success(response.message || "Product updated successfully");
    } catch (error: any) {
      toast.error(error.data?.message || "Failed to update product");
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
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Edit Product</h1>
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
            {(product.createdAt || product.updatedAt) && (
              <div className="text-sm text-muted-foreground space-y-0.5">
                {product.createdAt && <p>Added on: {fmtDate(product.createdAt)}</p>}
                {product.updatedAt && <p>Last updated: {fmtDate(product.updatedAt)}</p>}
              </div>
            )}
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
              <div className="mt-1 flex flex-wrap gap-1">
                {product.categories?.map((category) => (
                  <Badge key={category} className="capitalize">{category}</Badge>
                ))}
              </div>
              {product.isCustomized && (
                <Badge className="mt-2 bg-terracotta">Customizable</Badge>
              )}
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
                  {/* <FormField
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
                  /> */}
                </div>

                <FormField
                  control={form.control}
                  name="isCustomized"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Customizable Product</FormLabel>
                        <p className="text-sm text-muted-foreground">
                          Enable if customers can request customization for this product
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="categories"
                  render={() => (
                    <FormItem>
                      <FormLabel>Categories</FormLabel>
                      <FormControl>
                        <div className="space-y-4">
                          {/* Add new category */}
                          <div className="flex gap-2">
                            <Input 
                              value={newCategory}
                              onChange={(e) => setNewCategory(e.target.value)}
                              placeholder="Enter new category"
                              className="flex-1"
                            />
                            <Button 
                              type="button" 
                              variant="outline" 
                              onClick={handleAddNewCategory}
                              disabled={!newCategory.trim()}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          {/* Selected categories */}
                          <div className="flex flex-wrap gap-2">
                            {form.watch("categories").map((category) => (
                              <Badge 
                                key={category} 
                                className="pl-2 pr-1 py-1 flex items-center capitalize"
                              >
                                {category}
                                <button 
                                  type="button" 
                                  className="ml-1 hover:bg-black/20 rounded-full p-1"
                                  onClick={() => handleRemoveCategory(category)}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                          
                          {/* Available categories */}
                          {isLoadingCategories ? (
                            <div className="flex justify-center">
                              <Loader className="h-4 w-4 animate-spin" />
                            </div>
                          ) : (
                            categoriesData?.categories && categoriesData.categories.length > 0 && (
                              <div>
                                <p className="text-sm text-muted-foreground mb-2">Available categories:</p>
                                <div className="flex flex-wrap gap-2">
                                  {categoriesData.categories.map((category) => (
                                    <Badge 
                                      key={category} 
                                      variant={form.watch("categories").includes(category) ? "default" : "outline"}
                                      className="cursor-pointer capitalize"
                                      onClick={() => toggleCategory(category)}
                                    >
                                      {category}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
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
