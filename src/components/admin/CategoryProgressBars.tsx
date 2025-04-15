
import React from "react";
import { Progress } from "@/components/ui/progress";
import { CategoryCount } from "@/types/types";

type Props = {
  categories: CategoryCount[];
  totalProducts: number;
};

const CategoryProgressBars = ({ categories, totalProducts }: Props) => {
  // Convert the array of objects to a single object with category names as keys
  const categoryData: Record<string, number> = {};
  categories.forEach((category) => {
    // Each category object has a single key-value pair
    const key = Object.keys(category)[0];
    categoryData[key] = category[key];
  });

  return (
    <div className="space-y-4">
      {Object.entries(categoryData).map(([category, count], index) => {
        const percentage = Math.round((count / totalProducts) * 100);

        return (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{category}</span>
              <span>{count} products ({percentage}%)</span>
            </div>
            <Progress value={percentage} className="h-2" />
          </div>
        );
      })}
    </div>
  );
};

export default CategoryProgressBars;
