import { BookOpen, Coffee, ShoppingBag, ShoppingCart, Store } from "lucide-react";
import { useState } from "react";
import { useSaved } from "../../lib/useSaved";
import { AppHeader, mainButton, step } from "./parts";

const products = [
  { id: "mug", name: "Mug", price: 12, Icon: Coffee },
  { id: "book", name: "Notebook", price: 8, Icon: BookOpen },
  { id: "bag", name: "Tote bag", price: 18, Icon: ShoppingBag },
];

export function Shop({ name }: { name: string }) {
  const [shop, save] = useSaved<{ cart: Record<string, number>; orders: number }>("shop", { cart: {}, orders: 0 });
  const [placed, setPlaced] = useState(false);
  const count = products.reduce((sum, p) => sum + (shop.cart[p.id] ?? 0), 0);
  const total = products.reduce((sum, p) => sum + (shop.cart[p.id] ?? 0) * p.price, 0);

  const add = (id: string) => { setPlaced(false); save({ ...shop, cart: { ...shop.cart, [id]: (shop.cart[id] ?? 0) + 1 } }); };
  const order = () => { setPlaced(true); save({ cart: {}, orders: shop.orders + 1 }); };

  return (
    <>
      <AppHeader name={name} icon={<Store className="size-5" />}>
        <span data-box style={step(1)} className="flex h-9 items-center gap-2 rounded-lg bg-[var(--app-soft)] px-3 font-semibold text-[var(--app)]"><ShoppingCart className="size-4" aria-hidden="true" /><span data-value className="tabular-nums">{count}<span className="sr-only"> in the cart</span></span></span>
      </AppHeader>
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-2.5 p-3 sm:gap-3 sm:p-4">
        {products.map(({ id, name: product, price, Icon }, i) => (
          <div key={id} data-box style={step(i + 2)} className="flex min-w-0 flex-col rounded-xl border border-[var(--app-line)] p-2 sm:p-2.5">
            <span data-box style={step(i + 2)} className="grid min-h-0 flex-1 place-items-center rounded-lg bg-[var(--app-soft)] text-[var(--app)]"><Icon className="size-8" strokeWidth={1.6} aria-hidden="true" /></span>
            <p className="mt-2 flex flex-wrap justify-between gap-x-2 text-[0.95rem] font-semibold leading-tight max-[22rem]:text-[0.8rem]"><span data-text style={step(i + 3)}>{product}</span><span data-value style={step(i)} className="tabular-nums">${price}</span></p>
            <button type="button" data-box style={step(i + 4)} onClick={() => add(id)} className={`${mainButton} mt-2 h-9 text-[0.95rem]`}><span data-text style={step(i + 4)}>Add</span><span className="sr-only"> {product} to the cart</span></button>
          </div>
        ))}
      </div>
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-t border-[var(--app-line)] px-4">
        <p role="status" className="text-[0.95rem] font-semibold leading-tight"><span data-value style={step(3)}>{placed ? `Order ${shop.orders} saved. Thank you!` : count ? `Total: $${total}` : "Your cart is empty"}</span></p>
        <button type="button" data-box style={step(7)} onClick={order} disabled={!count} className={`${mainButton} h-10 shrink-0 px-4 disabled:opacity-45`}><span data-text style={step(7)}>Place order</span></button>
      </div>
    </>
  );
}
