import React from "react";

type DataCardProps = {
    id: string;
    title?: string;
    price?: string;
    currency?: string;
    data?: string;
    validity?: string;
    ordeStatus?: string;
    orderDate?: string;
    orderTime?: string;
    amount?: string;
    totalPrice?: string;
    selected: boolean;
    icon?: React.JSX.Element;
    onSelect: (id: string) => void;
    showButton?: boolean;
    hideRadio?: boolean;
    buttonText?: string;
    quantity?: string;
    itemPrice?: string;
    onButtonClick?: () => void;
};

const TDataCard: React.FC<DataCardProps> = ({
    id,
    title,
    price,
    currency,
    data,
    validity,
    ordeStatus,
    orderDate,
    orderTime,
    amount,
    totalPrice,
    selected,
    icon: icon,
    onSelect,
    showButton,
    hideRadio,
    buttonText,
    quantity,
    itemPrice,
    onButtonClick,
}) => {
    return (
        <label
            className={`t_dataCard ${selected ? "active" : ""}`}
        >
            {!hideRadio && onSelect && (
                <input 
                    className="t_dataCard_radio"
                    type="radio"
                    name="dataCard"
                    checked={selected}
                    onChange={() => onSelect(id)}
                    style={{ marginBottom: "12px" }}
                />
            )}

            <div className="t_dataCard_title flex flex-col justify-center items-center gap-1 pb-3">
                {icon && <span className="block mb-2">{icon}</span>}
                {title && (
                    <strong title={title} className="text-base font-bold whitespace-nowrap overflow-hidden text-ellipsis block max-w-full">
                        {title} tester
                    </strong>
                )}
                {ordeStatus && (
                    <span className={`t_orderStatus ${ordeStatus}`}>{ordeStatus}</span>
                )}
                {price && (
                    <div className="t_dataCard_price text-2xl font-bold">
                        {price} <span className="font-normal text-xs">{currency}</span>
                    </div>
                )}
            </div>
            
            <div className="t_dataCard_dataVal flex flex-col justify-between gap-1">
                {data && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M2 3.5V8.49997C2 9.60502 3.791 10.5 6 10.5C8.20901 10.5 10 9.60502 10 8.49997V3.5M2 3.5C2 4.605 3.791 5.5 6 5.5C8.20901 5.5 10 4.605 10 3.5M2 3.5C2 2.395 3.791 1.5 6 1.5C8.20901 1.5 10 2.395 10 3.5" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Data:
                        </span>
                        <span className="text-sm font-bold">{data}</span>
                    </div>
                )}

                {validity && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <g clipPath="url(#clip0_2409_9823)">
                                    <path d="M6 4V6L7.5 7.5M10.5 6C10.5 6.59095 10.3836 7.17611 10.1575 7.72207C9.93127 8.26807 9.59985 8.76413 9.18195 9.18195C8.76413 9.59985 8.26807 9.93127 7.72207 10.1575C7.17611 10.3836 6.59095 10.5 6 10.5C5.40905 10.5 4.82389 10.3836 4.27792 10.1575C3.73196 9.93127 3.23588 9.59985 2.81802 9.18195C2.40016 8.76413 2.06869 8.26807 1.84254 7.72207C1.61639 7.17611 1.5 6.59095 1.5 6C1.5 4.80652 1.97411 3.66193 2.81802 2.81802C3.66193 1.97411 4.80652 1.5 6 1.5C7.19348 1.5 8.33805 1.97411 9.18195 2.81802C10.0259 3.66193 10.5 4.80652 10.5 6Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </g>
                                <defs>
                                    <clipPath id="clip0_2409_9823">
                                        <rect width="12" height="12" fill="white" />
                                    </clipPath>
                                </defs>
                            </svg>
                            Validity:
                        </span>
                        <span className="text-sm font-bold">{validity}</span>
                    </div>
                )}

                {orderDate && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            Order Date:
                        </span>
                        <span className="text-sm font-bold">{orderDate}</span>
                    </div>
                )}

                {orderTime && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            Order Time:
                        </span>
                        <span className="text-sm font-bold">{orderTime}</span>
                    </div>
                )}

                {amount && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            Amount:
                        </span>
                        <span className="text-sm font-bold">{amount}</span>
                    </div>
                )}

                {totalPrice && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            Total Price:
                        </span>
                        <span className="text-sm font-bold">{totalPrice}</span>
                    </div>
                )}

                {quantity && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            Quantity:
                        </span>
                        <span className="text-sm font-bold">{quantity}</span>
                    </div>
                )}

                {itemPrice && (
                    <div className="flex justify-between gap-3 items-center">
                        <span className="font-normal text-xs flex gap-2 items-center">
                            Price:
                        </span>
                        <span className="text-sm font-bold">{itemPrice}</span>
                    </div>
                )}

                {/* Optional button */}
                {showButton && (
                    <div className="tDataCard_Btn mt-2">
                        <button className="t_btn t_btn_small t_btn_outlined" onClick={onButtonClick}>
                            {buttonText}
                        </button>
                    </div>
                )}
            </div>
        </label>
    );
};

export default TDataCard;