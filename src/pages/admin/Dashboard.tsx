
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useStatsQuery } from "@/redux/api/dashboardAPI";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Users, 
  Package, 
  ShoppingBag, 
  DollarSign,
  Loader
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import StatsCard from "@/components/admin/StatsCard";
import RecentOrdersTable from "@/components/admin/RecentOrdersTable";
import GenderRatioChart from "@/components/admin/GenderRatioChart";
import CategoryProgressBars from "@/components/admin/CategoryProgressBars";

const Dashboard = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useStatsQuery(user?._id || "");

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
        Error loading dashboard data. Please try again later.
      </div>
    );
  }

  const { stats } = data;
  const { count, chart } = stats;

  // Monthly order data for chart
  const orderData = chart.order.map((value, index) => ({
    month: [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ][index],
    orders: value,
  }));

  // Calculate total products for percentage calculation
  const totalProducts = Object.values(stats.categoryCount).reduce((sum, item: any) => sum + item.count, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="Total Revenue"
            value={`$${count.revenue.toLocaleString()}`}
            icon={DollarSign}
            changePercent={stats.changePercent.revenue}
            color="green" 
          />
          <StatsCard 
            title="Total Products"
            value={count.product}
            icon={Package}
            changePercent={stats.changePercent.product}
            color="blue" 
          />
          <StatsCard 
            title="Total Users"
            value={count.user}
            icon={Users}
            changePercent={stats.changePercent.user}
            color="orange" 
          />
          <StatsCard 
            title="Total Orders"
            value={count.order}
            icon={ShoppingBag}
            changePercent={stats.changePercent.order}
            color="purple" 
          />
        </div>
      </div>

      {/* Category Progress Bars */}
      <Card>
        <CardHeader>
          <CardTitle>Product Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryProgressBars 
            categories={stats.categoryCount} 
            totalProducts={totalProducts}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders Chart */}
        <Card className="col-span-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Orders Throughout the Year</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={orderData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gender Ratio Donut Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Gender Ratio</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center items-center h-72">
            <GenderRatioChart 
              maleCount={stats.userRatio.male} 
              femaleCount={stats.userRatio.female}
              otherCount={stats.userRatio.other} 
            />
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <RecentOrdersTable transactions={stats.latestTransaction} />
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
