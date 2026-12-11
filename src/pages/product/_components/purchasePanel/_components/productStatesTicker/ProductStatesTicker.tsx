
import { useEffect, useMemo, useState } from "react";
import { toPersianDigits } from "smart-persian-tools";

interface ProductStatsTickerProps {
    inStockQty: number;
    inCartCount: number;
    inFavedCount: number;
}

export default function ProductStatsTicker({
    inStockQty,
    inCartCount,
    inFavedCount,
}: ProductStatsTickerProps) {
    const [activeIndex, setActiveIndex] = useState(0);

    const messages = useMemo(() => {
        const items: {
            text: string;
            color: string;
        }[] = [];

        if (inStockQty > 0 && inStockQty < 10) {
            items.push({
                text: `تنها ${toPersianDigits(inStockQty)} عدد در انبار باقی مانده`,
                color: "text-amber-600",
            });
        }

        if (inCartCount >= 10) {
            const count = Math.floor(inCartCount / 10) * 10;

            items.push({
                text: `در سبد خرید ${toPersianDigits(`${count}+`)} نفر`,
                color: "text-blue-600",
            });
        }

        if (inFavedCount >= 10) {
            const count = Math.floor(inFavedCount / 10) * 10;

            items.push({
                text: `${toPersianDigits(`${count}+`)} نفر به این محصول علاقه‌مند هستند`,
                color: "text-rose-600",
            });
        }

        return items;
    }, [inStockQty, inCartCount, inFavedCount]);

    useEffect(() => {
        setActiveIndex(0);

        if (messages.length <= 1) return;

        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % messages.length);
        }, 3000);

        return () => clearInterval(interval);
    }, [messages]);

    if (messages.length === 0) return null;

    return (
        <div className="relative h-5 overflow-hidden text-center">
            {messages.map((message, index) => {
                const isActive = index === activeIndex;
                const isPrevious = index < activeIndex;

                return (
                    <p
                        key={index}
                        className={`
                            absolute inset-0 flex items-center justify-center
                            whitespace-nowrap font-medium
                            text-[10px] sm:text-[12px]
                            transition-all duration-500 ease-in-out
                            ${message.color}
                            ${
                                isActive
                                    ? "translate-y-0 opacity-100"
                                    : isPrevious
                                        ? "-translate-y-full opacity-0"
                                        : "translate-y-full opacity-0"
                            }
                        `}
                    >
                        {message.text}
                    </p>
                );
            })}
        </div>
    );
}
