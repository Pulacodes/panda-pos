import React, { useState, useEffect } from "react";
import { Line, Bar, Pie } from "react-chartjs-2";
import { format } from "date-fns";
import { FaUsers, FaTicketAlt, FaCocktail, FaCrown } from "react-icons/fa";
import { BsArrowUpShort, BsArrowDownShort } from "react-icons/bs";
import {
    Chart as ChartJS,
    LineElement,
    BarElement,
    ArcElement,
    PointElement,
    LineController,
    BarController,
    CategoryScale,
    LinearScale,
    Title,
    Tooltip,
    Legend,
    Filler,
  } from "chart.js";
  
  ChartJS.register(
    LineElement,
    BarElement,
    ArcElement,
    PointElement,
    LineController,
    BarController,
    CategoryScale,
    LinearScale,
    Title,
    Tooltip,
    Legend,
    Filler
  );
  

// Define the type for sales data
interface SalesData {
  date: string;
  totalRevenue: number;
  barSales: number;
  floorSales: number;
  ticketsSold: number;
  avgCustomerSpend: number;
}

const NightclubDashboard = () => {
  const [dateRange, setDateRange] = useState("week");
  const [searchTerm, setSearchTerm] = useState("");
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/dashboard/sales");
        if (!res.ok) throw new Error("Failed to fetch dashboard data");
        const data = await res.json();
        // Convert string numbers to numbers if needed
        const parsed = (Array.isArray(data) ? data : []).map((item: unknown) => {
          if (
            typeof item === 'object' && item !== null &&
            'date' in item && 'totalRevenue' in item && 'barSales' in item &&
            'floorSales' in item && 'ticketsSold' in item && 'avgCustomerSpend' in item
          ) {
            const obj = item as Record<string, unknown>;
            return {
              date: String(obj.date),
              totalRevenue: Number(obj.totalRevenue ?? 0),
              barSales: Number(obj.barSales ?? 0),
              floorSales: Number(obj.floorSales ?? 0),
              ticketsSold: Number(obj.ticketsSold ?? 0),
              avgCustomerSpend: Number(obj.avgCustomerSpend ?? 0),
            };
          }
          return {
            date: '',
            totalRevenue: 0,
            barSales: 0,
            floorSales: 0,
            ticketsSold: 0,
            avgCustomerSpend: 0,
          };
        });
        setSalesData(parsed);
      } catch (err: unknown) {
        if (err && typeof err === 'object' && 'message' in err) {
          setError((err as { message: string }).message || "Unknown error");
        } else {
          setError("Unknown error");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Calculate summary values
  const totalRevenue = salesData.reduce((sum, d) => sum + d.totalRevenue, 0);
  const today = format(new Date(), "yyyy-MM-dd");
  const todayData = salesData.find(d => d.date === today);
  const todaysSales = todayData ? todayData.totalRevenue : 0;
  const barSales = salesData.reduce((sum, d) => sum + d.barSales, 0);
  const floorSales = salesData.reduce((sum, d) => sum + d.floorSales, 0);

  // Calculate change percentages (simple: last vs previous day)
  const getChange = (key: keyof SalesData) => {
    if (salesData.length < 2) return 0;
    const last = Number(salesData[salesData.length - 1][key]);
    const prev = Number(salesData[salesData.length - 2][key]);
    if (prev === 0) return 0;
    return Number((((last - prev) / prev) * 100).toFixed(1));
  };

  const StatsCard = ({ title, value, icon, change }: { title: string; value: number; icon: React.ReactNode; change: number }) => (
    <div className="bg-dark-card bg-opacity-80 p-6 rounded-lg backdrop-blur-md border border-dark-border">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-gray-600 text-sm">{title}</p>
          <h3 className="text-2xl font-bold text-black mt-2">M{value.toLocaleString()}</h3>
          <div className={`flex items-center mt-2 ${change >= 0 ? 'text-chart-2' : 'text-destructive'}`}> 
            {change >= 0 ? <BsArrowUpShort size={20} /> : <BsArrowDownShort size={20} />}
            <span className="text-sm">{Math.abs(change)}%</span>
          </div>
        </div>
        <div className="text-white p-3 bg-primary bg-opacity-20 rounded-full">
          {icon}
        </div>
      </div>
    </div>
  );

  const filteredSalesData = salesData.filter(item => {
    if (!searchTerm) return true;
    return (
      format(new Date(item.date), "MMM dd, yyyy").toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const lineChartData = {
    labels: salesData.map(item => format(new Date(item.date), "MMM dd")),
    datasets: [{
      label: "Daily Revenue",
      data: salesData.map(item => item.totalRevenue),
      borderColor: "#0D6EFD",
      tension: 0.4,
      fill: true,
      backgroundColor: "rgba(222, 222, 228, 0.5)"
    }]
  };

  const pieChartData = {
    labels: ["Bar Sales", "Floor Sales"],
    datasets: [{
      data: [barSales, floorSales],
      backgroundColor: ["#FF6F61", "#03A9F4"]
    }]
  };

  // Bar chart for last 7 days
  const last7 = salesData.slice(-7);
  const barChartData = {
    labels: last7.map(item => format(new Date(item.date), "EEE")),
    datasets: [{
      label: "Weekly Sales",
      data: last7.map(item => item.totalRevenue),
      backgroundColor: "#4CAF50"
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: "white"
        }
      }
    },
    scales: {
      y: {
        ticks: { color: "#FAFAFB" },
        grid: { color: "rgba(13, 13, 13, 0.14)" }
      },
      x: {
        ticks: { color: "#FAFAFB" },
        grid: { color: "rgba(0, 0, 0, 0.34)" }
      }
    }
  };

  return (
    <div className="min-h-screen bg-dark-background p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-black mb-8">Nightclub Sales Dashboard</h1>
        {loading ? (
          <div className="text-white">Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Revenue"
            value={totalRevenue}
            icon={<FaUsers size={24} />}
            change={getChange('totalRevenue')}
          />
          <StatsCard
            title="Today's Sales"
            value={todaysSales}
            icon={<FaTicketAlt size={24} />}
            change={getChange('totalRevenue')}
          />
          <StatsCard
            title="Bar Sales"
            value={barSales}
            icon={<FaCocktail size={24} />}
            change={getChange('barSales')}
          />
          <StatsCard
            title="Floor Sales"
            value={floorSales}
            icon={<FaCrown size={24} />}
            change={getChange('floorSales')}
          />
        </div>

        <div className="grid grid-cols-1 text-white lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-primary p-6 rounded-lg">
            <h3 className="text-xl font-bold text-gray-200 mb-4">Revenue Trend</h3>
            <Line data={lineChartData} options={chartOptions} />
          </div>
          <div className="bg-black text-white p-6 rounded-lg">
            <h3 className="text-xl font-bold text-white mb-4">Weekly Performance</h3>
            <Bar data={barChartData} options={chartOptions} className="text-gray-600" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-dark-card p-6 rounded-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-black">Sales Summary</h3>
              <div className="flex gap-2">
                <select
                  className="bg-dark-secondary text-black px-4 py-2 rounded"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                >
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-dark-secondary text-black px-4 py-2 rounded"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-black">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="py-3 text-left">Date</th>
                    <th className="py-3 text-right">Revenue</th>
                    <th className="py-3 text-right">Tickets</th>
                    <th className="py-3 text-right">Bar Sales</th>
                    <th className="py-3 text-right">Floor Sales</th>
                    <th className="py-3 text-right">Avg. Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSalesData.slice(0, 5).map((item, index) => (
                    <tr key={index} className="border-b border-dark-border hover:bg-secondary">
                      <td className="py-3">{format(new Date(item.date), "MMM dd, yyyy")}</td>
                      <td className="py-3 text-right">M{item.totalRevenue.toLocaleString()}</td>
                      <td className="py-3 text-right">{item.ticketsSold}</td>
                      <td className="py-3 text-right">M{item.barSales.toLocaleString()}</td>
                      <td className="py-3 text-right">M{item.floorSales.toLocaleString()}</td>
                      <td className="py-3 text-right">M{item.avgCustomerSpend}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-primary p-6 rounded-lg">
            <h3 className="text-xl font-bold text-white mb-4">Revenue Distribution</h3>
            <Pie data={pieChartData} options={chartOptions} />
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default NightclubDashboard;