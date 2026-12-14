
const Order = require("../models/order.model");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

exports.getSalesReport = asyncHandler(async (req, res, next) => {
  const { startDate, endDate } = req.query;

  const matchStage = {
    status: "delivered",
  };

  // Validate dates
  if (startDate || endDate) {
    matchStage.createdAt = {};

    if (startDate) {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        return next(new AppError("Invalid start date", 400));
      }

      matchStage.createdAt.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        return next(new AppError("Invalid end date", 400));
      }

      // Include the entire end date
      end.setHours(23, 59, 59, 999);

      matchStage.createdAt.$lte = end;
    }
  }

  const summary = await Order.aggregate([
    {
      $match: matchStage,
    },

    // Separate every product inside the order
    {
      $unwind: "$items",
    },

    // Calculate total price for each item
    {
      $addFields: {
        itemTotal: {
          $multiply: ["$items.price", "$items.quantity"],
        },
      },
    },

    {
      $facet: {
        // Overall sales
        overallSales: [
          {
            $group: {
              _id: null,
              totalSalesAmount: {
                $sum: "$itemTotal",
              },
              totalUnits: {
                $sum: "$items.quantity",
              },
              orderIds: {
                $addToSet: "$_id",
              },
            },
          },
          {
            $project: {
              _id: 0,
              totalSalesAmount: 1,
              totalUnits: 1,
              numberOfOrders: {
                $size: "$orderIds",
              },
            },
          },
        ],

        // Top 5 products
        topProducts: [
          {
            $group: {
              _id: "$items.product",
              name: {
                $first: "$items.name",
              },
              revenue: {
                $sum: "$itemTotal",
              },
              quantitySold: {
                $sum: "$items.quantity",
              },
            },
          },
          {
            $sort: {
              revenue: -1,
            },
          },
          {
            $limit: 5,
          },
        ],

        // Top 5 users
        topUsers: [
          {
            $group: {
              _id: "$user",
              totalSpent: {
                $sum: "$itemTotal",
              },
              totalPurchases: {
                $addToSet: "$_id",
              },
              totalQuantity: {
                $sum: "$items.quantity",
              },
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "_id",
              foreignField: "_id",
              as: "user",
            },
          },
          {
            $unwind: "$user",
          },
          {
            $project: {
              _id: 1,
              name: "$user.name",
              email: "$user.email",
              totalSpent: 1,
              totalQuantity: 1,
              totalPurchases: {
                $size: "$totalPurchases",
              },
            },
          },
          {
            $sort: {
              totalSpent: -1,
            },
          },
          {
            $limit: 5,
          },
        ],

        // Monthly sales
        monthlySales: [
          {
            $group: {
              _id: {
                year: {
                  $year: "$createdAt",
                },
                month: {
                  $month: "$createdAt",
                },
              },
              totalRevenue: {
                $sum: "$itemTotal",
              },
              totalQuantity: {
                $sum: "$items.quantity",
              },
              orderIds: {
                $addToSet: "$_id",
              },
            },
          },
          {
            $project: {
              _id: 1,
              totalRevenue: 1,
              totalQuantity: 1,
              totalPurchases: {
                $size: "$orderIds",
              },
            },
          },
          {
            $sort: {
              "_id.year": 1,
              "_id.month": 1,
            },
          },
        ],
      },
    },
  ]);

  const data = summary[0];

  // Default values when there are no delivered orders
  if (data.overallSales.length === 0) {
    data.overallSales = [
      {
        totalSalesAmount: 0,
        totalUnits: 0,
        numberOfOrders: 0,
      },
    ];
  }

  res.status(200).json({
    message: "Sales report fetched successfully",
    data,
  });
});
