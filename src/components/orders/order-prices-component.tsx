import React from "react";

type PriceItem = {
  title: string;
  amount?: string;
  status?: string;
  statusClass?: string;
};

type OrderPricesProps = {
  prices: PriceItem[];
  title?: string;
};

const OrderPricesComponent: React.FC<OrderPricesProps> = ({ prices, title }) => {
  return (
    <div className="">
      {title && <h3 className="t_orderPrices_title mt-2 mb-2 text-base font-medium">{title}</h3>}
      <div className="flex flex-wrap justify-between gap_max_10">
        {prices.map((item, index) => (
          <div key={index} className="t_orderPrice">
            <span>{item.title}</span>
            {!item.status && (
              <strong>{item.amount}</strong>
            )}
            {item.status && (
              <span className={`t_orderStatus ${item.statusClass || ""}`}>
                {item.status}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderPricesComponent;