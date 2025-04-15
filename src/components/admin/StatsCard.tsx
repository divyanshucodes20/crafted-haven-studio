
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  changePercent: number;
  color: "blue" | "green" | "orange" | "purple" | "red";
}

const colorClasses = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  orange: "bg-orange-100 text-orange-600",
  purple: "bg-purple-100 text-purple-600",
  red: "bg-red-100 text-red-600",
};

const StatsCard = ({ title, value, icon: Icon, changePercent, color }: StatsCardProps) => {
  const isPositive = changePercent >= 0;
  
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
          <div className={cn("p-3 rounded-full", colorClasses[color])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
        <div className="mt-4 flex items-center">
          <div
            className={cn(
              "flex items-center text-sm font-medium",
              isPositive ? "text-green-600" : "text-red-600"
            )}
          >
            {isPositive ? (
              <ArrowUp className="mr-1 h-4 w-4" />
            ) : (
              <ArrowDown className="mr-1 h-4 w-4" />
            )}
            <span>{Math.abs(changePercent).toFixed(1)}%</span>
          </div>
          <span className="text-sm text-gray-500 ml-2">vs. last month</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
