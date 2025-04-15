
import React, { useState } from "react";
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
import { Loader, Star, Trash } from "lucide-react";

const UserReviews = () => {
  // This would normally come from an API, but we'll mock it for now
  const [reviews, setReviews] = useState([
    {
      _id: "1",
      userName: "John Doe",
      userEmail: "john@example.com",
      userPicture: "https://randomuser.me/api/portraits/men/32.jpg",
      reviewDescription: "I absolutely love the pottery items! The craftsmanship is amazing and they arrived quickly and well-packaged.",
    },
    {
      _id: "2",
      userName: "Sarah Smith",
      userEmail: "sarah@example.com",
      userPicture: "https://randomuser.me/api/portraits/women/44.jpg",
      reviewDescription: "The earthenware products are stunning and the customer service was excellent. I will definitely be ordering more in the future.",
    },
    {
      _id: "3",
      userName: "Michael Brown",
      userEmail: "michael@example.com",
      userPicture: "https://randomuser.me/api/portraits/men/67.jpg",
      reviewDescription: "The quality of the ceramics exceeded my expectations. Each piece feels unique and special.",
    },
  ]);
  
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleDelete = () => {
    setIsLoading(true);
    
    // Mock API call
    setTimeout(() => {
      const updatedReviews = reviews.filter(review => review._id !== selectedReview._id);
      setReviews(updatedReviews);
      setIsLoading(false);
      setIsDeleteDialogOpen(false);
      
      toast.success("Review deleted successfully");
    }, 500);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">User Reviews</h1>
      <p className="text-gray-500">Manage customer testimonials and feedback</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews.map((review) => (
          <Card key={review._id} className="overflow-hidden">
            <CardHeader className="bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={review.userPicture} alt={review.userName} />
                    <AvatarFallback>{review.userName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-base">{review.userName}</CardTitle>
                    <p className="text-sm text-gray-500">{review.userEmail}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:bg-red-50"
                  onClick={() => {
                    setSelectedReview(review);
                    setIsDeleteDialogOpen(true);
                  }}
                >
                  <Trash className="h-4 w-4" />
                </Button>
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
              <p className="text-gray-700">{review.reviewDescription}</p>
            </CardContent>
          </Card>
        ))}
      </div>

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
              disabled={isLoading}
            >
              {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Empty state if no reviews */}
      {reviews.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No user reviews yet.</p>
        </Card>
      )}
    </div>
  );
};

export default UserReviews;
