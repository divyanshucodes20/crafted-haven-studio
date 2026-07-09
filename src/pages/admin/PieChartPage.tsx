
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { usePieQuery } from "@/redux/api/dashboardAPI";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const COLORS = [
  "#0088FE", "#00C49F", "#FFBB28", "#FF8042", 
  "#8884D8", "#83A6ED", "#8DD1E1", "#82CA9D"
];

const PieChartPage = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = usePieQuery();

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
        Error loading pie chart data. Please try again later.
      </div>
    );
  }

  const { charts } = data;

  // Transform data for charts
  const orderFulfillmentData = [
    { name: "Processing", value: charts.orderFullfillment.processing },
    { name: "Shipped", value: charts.orderFullfillment.shipped },
    { name: "Delivered", value: charts.orderFullfillment.delivered },
  ];

  const productCategoriesData = charts.productCategories.map((category) => ({
    name: Object.keys(category)[0],
    value: Object.values(category)[0],
  }));

  const revenueDistributionData = [
    { name: "Net Margin", value: charts.revenueDistribution.netMargin },
    { name: "Discount", value: charts.revenueDistribution.discount },
    { name: "Production Cost", value: charts.revenueDistribution.productionCost },
    { name: "Burnt", value: charts.revenueDistribution.burnt },
    { name: "Marketing Cost", value: charts.revenueDistribution.marketingCost },
  ];

  const usersAgeGroupData = [
    { name: "Teen", value: charts.usersAgeGroup.teen },
    { name: "Adult", value: charts.usersAgeGroup.adult },
    { name: "Old", value: charts.usersAgeGroup.old },
  ];

  const adminCustomerData = [
    { name: "Admin", value: charts.adminCustomer.admin },
    { name: "Customer", value: charts.adminCustomer.customer },
  ];

  // Component for rendering each pie chart
  const PieChartComponent = ({ data, title }: { data: any[]; title: string }) => (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`${value}`, ""]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Pie Charts</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <PieChartComponent data={orderFulfillmentData} title="Order Fulfillment" />
        <PieChartComponent data={productCategoriesData} title="Product Categories" />
        <PieChartComponent data={revenueDistributionData} title="Revenue Distribution" />
        <PieChartComponent data={usersAgeGroupData} title="Users Age Group" />
        <PieChartComponent data={adminCustomerData} title="Admin vs Customer Ratio" />
      </div>
    </div>
  );
};

export default PieChartPage;
