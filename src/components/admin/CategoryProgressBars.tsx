
import React from "react";
import { Progress } from "@/components/ui/progress";

interface CategoryProgressBarsProps {
  categories: Record<string, any>[];
  totalProducts: number;
}

const CategoryProgressBars: React.FC<CategoryProgressBarsProps> = ({ 
  categories, 
  totalProducts 
}) => {
  // Generate random but consistent colors for each category
  const getColorForCategory = (categoryName: string) => {
    // Simple hash function to generate a color based on category name
    let hash = 0;
    for (let i = 0; i < categoryName.length; i++) {
      hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = hash % 360;
    return `hsl(${hue}, 70%, 60%)`;
  };

  return (
    <div className="space-y-4">
      {categories.map((category) => {
        const categoryName = Object.keys(category)[0];
        const count = category[categoryName];
        const percentage = (count / totalProducts) * 100;
        const color = getColorForCategory(categoryName);
        
        return (
          <div key={categoryName} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium capitalize">{categoryName}</span>
              <span className="text-muted-foreground">{count} products ({percentage.toFixed(1)}%)</span>
            </div>
            <Progress 
              value={percentage}
              className="h-2"
              style={{ 
                '--progress-background': color 
              } as React.CSSProperties}
            />
          </div>
        );
      })}
    </div>
  );
};

export default CategoryProgressBars;
