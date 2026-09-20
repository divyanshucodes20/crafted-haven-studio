import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Loader, Star, Trash, Eye, EyeOff } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  useGetUploadedReviewsQuery, 
  useGetNonUploadedReviewsQuery,
  useSwitchUploadedStatusMutation,
  useDeleteReviewMutation 
} from "@/redux/api/userReviewAPI";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import { fmtDate } from "@/utils/formatDate";

const ITEMS_PER_PAGE = 7;

const UserReviews = () => {
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data: uploadedData, isLoading: isLoadingUploaded } = useGetUploadedReviewsQuery();
  const { data: nonUploadedData, isLoading: isLoadingNonUploaded } = useGetNonUploadedReviewsQuery();
  
  const [switchUploadedStatus] = useSwitchUploadedStatusMutation();
  const [deleteReview] = useDeleteReviewMutation();
  
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() =>
    new URLSearchParams(location.search).has("pending") ? "non-uploaded" : "uploaded"
  );
  const [currentPage, setCurrentPage] = useState(1);

  const handleDeleteClick = (review: any) => {
    setSelectedReview(review);
    setIsDeleteDialogOpen(true);
  };
  
  const handleDelete = async () => {
    try {
      const response = await deleteReview({
        reviewId: selectedReview._id
      }).unwrap();
      
      setIsDeleteDialogOpen(false);
      // Use the backend message if available
      toast.success(response.message || "Review deleted successfully");
    } catch (error: any) {
      toast.error(error.data?.message || "Failed to delete review");
    }
  };

  const handleToggleVisibility = async (review: any) => {
    try {
      const response = await switchUploadedStatus({
        reviewId: review._id
      }).unwrap();
      
      // Use the backend message if available
      toast.success(response.message || `Review ${review.uploaded ? "hidden" : "published"} successfully`);
    } catch (error: any) {
      toast.error(error.data?.message || "Failed to update review visibility");
    }
  };

  // Calculate pagination
  const reviews = activeTab === "uploaded" 
    ? (uploadedData?.reviews || [])
    : (nonUploadedData?.reviews || []);
  
  const totalPages = Math.ceil(reviews.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedReviews = reviews.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const isLoading = activeTab === "uploaded" ? isLoadingUploaded : isLoadingNonUploaded;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">User Reviews</h1>
      <p className="text-gray-500">Manage customer testimonials and feedback</p>
      
      <Tabs value={activeTab} onValueChange={(value) => { setActiveTab(value); setCurrentPage(1); }}>
        <TabsList>
          <TabsTrigger value="uploaded">Published Reviews</TabsTrigger>
          <TabsTrigger value="non-uploaded">Pending Reviews</TabsTrigger>
        </TabsList>
        
        <TabsContent value="uploaded" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedReviews.length === 0 ? (
              <Card className="p-8 text-center col-span-1 md:col-span-2 lg:col-span-3">
                <p className="text-gray-500">No published reviews yet.</p>
              </Card>
            ) : (
              paginatedReviews.map((review) => (
                <ReviewCard 
                  key={review._id} 
                  review={review} 
                  onDelete={handleDeleteClick}
                  onToggleVisibility={handleToggleVisibility}
                  isUploaded={true}
                />
              ))
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="non-uploaded" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedReviews.length === 0 ? (
              <Card className="p-8 text-center col-span-1 md:col-span-2 lg:col-span-3">
                <p className="text-gray-500">No pending reviews yet.</p>
              </Card>
            ) : (
              paginatedReviews.map((review) => (
                <ReviewCard 
                  key={review._id} 
                  review={review} 
                  onDelete={handleDeleteClick}
                  onToggleVisibility={handleToggleVisibility}
                  isUploaded={false}
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
            
            {[...Array(totalPages)].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  onClick={() => handlePageChange(i + 1)} 
                  isActive={currentPage === i + 1}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Review</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user review? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

interface ReviewCardProps {
  review: any;
  onDelete: (review: any) => void;
  onToggleVisibility: (review: any) => void;
  isUploaded: boolean;
}

const ReviewCard = ({ review, onDelete, onToggleVisibility, isUploaded }: ReviewCardProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gray-50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarImage src={review.userPicture} alt={review.userName} />
              <AvatarFallback>{review.userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <CardTitle className="text-base truncate">{review.userName}</CardTitle>
              <p className="text-sm text-gray-500 truncate">{review.userEmail}</p>
              {review.createdAt && (
                <p className="text-xs text-gray-400 mt-0.5">Submitted on {fmtDate(review.createdAt)}</p>
              )}
            </div>
          </div>
          <div className="flex space-x-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              className={isUploaded ? "text-green-600 hover:bg-green-50" : "text-amber-600 hover:bg-amber-50"}
              onClick={() => onToggleVisibility(review)}
              title={isUploaded ? "Hide review" : "Publish review"}
            >
              {isUploaded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-500 hover:bg-red-50"
              onClick={() => onDelete(review)}
              title="Delete review"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex items-center mb-2">
          {[1, 2, 3, 4, 5].map((_, index) => (
            <Star
              key={index}
              className="h-4 w-4 fill-yellow-400 text-yellow-400"
            />
          ))}
        </div>
        <p className="text-gray-700 line-clamp-3">{review.reviewDescription}</p>
      </CardContent>
    </Card>
  );
};

export default UserReviews;
