import React from "react";

// Utility function to combine class names
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// Simple Card component
const Card = ({ className, children, ...props }) => (
  <div
    className={cn(
      "rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

const CardContent = ({ className, children, ...props }) => (
  <div className={cn("p-4", className)} {...props}>
    {children}
  </div>
);

const FeatureCard = ({ title, description, icon: Icon, onClick, gradient, highlight }) => {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl group overflow-hidden",
        gradient && "bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0",
        highlight && "md:col-span-2 lg:col-span-3"
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "p-3 rounded-xl transition-transform group-hover:scale-110",
              gradient ? "bg-white/20" : "bg-blue-100"
            )}
          >
            <Icon
              className={cn(
                "w-6 h-6",
                gradient ? "text-white" : "text-blue-600"
              )}
            />
          </div>
          <div className="flex-1">
            <h3
              className={cn(
                "font-semibold text-lg mb-1",
                gradient ? "text-white" : "text-gray-900"
              )}
            >
              {title}
            </h3>
            <p
              className={cn(
                "text-sm leading-relaxed",
                gradient ? "text-white/90" : "text-gray-600"
              )}
            >
              {description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FeatureCard;
