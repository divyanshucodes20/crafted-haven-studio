
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useBarQuery } from "@/redux/api/dashboardAPI";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const BarChartPage = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useBarQuery();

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
        Error loading bar chart data. Please try again later.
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
    orders: charts.orders[index] || 0,
  }));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Bar Charts</h1>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Statistics</CardTitle>
        </CardHeader>
        <CardContent className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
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
              <Bar dataKey="users" name="Users" fill="#8884d8" />
              <Bar dataKey="products" name="Products" fill="#82ca9d" />
              <Bar dataKey="orders" name="Orders" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default BarChartPage;
