
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useLineQuery } from "@/redux/api/dashboardAPI";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const LineChartPage = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useLineQuery();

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
        Error loading line chart data. Please try again later.
      </div>
    );
  }

  const { charts } = data;

  // Transform data for charts
  const monthlyData = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ].map((month, index) => ({
    month,
    users: charts.users[index] || 0,
    products: charts.products[index] || 0,
    discount: charts.discount[index] || 0,
    revenue: charts.revenue[index] || 0,
  }));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Line Charts</h1>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Statistics</CardTitle>
        </CardHeader>
        <CardContent className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={monthlyData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 60,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month" 
                angle={-45} 
                textAnchor="end" 
                height={70} 
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="users" 
                name="Active Users" 
                stroke="#8884d8" 
                activeDot={{ r: 8 }} 
              />
              <Line 
                type="monotone" 
                dataKey="products" 
                name="Total Products" 
                stroke="#82ca9d" 
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                name="Total Revenue" 
                stroke="#ff7300" 
              />
              <Line 
                type="monotone" 
                dataKey="discount" 
                name="Discount Allotted" 
                stroke="#ffc658" 
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default LineChartPage;
