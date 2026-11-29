import React from "react";
import { assetUrl } from "../../config";
import { getOrderStatusClass } from "./orderStatus";

export default function OrderBlock({order,clickable, setSelectOrder, setIsFullItemModalOpen, setMode}) {
 
  return (
    <tr className={clickable&&"isClicking-item"} onClick={()=>{
      if(clickable){
        setSelectOrder(order);
        setMode('order')
        setIsFullItemModalOpen(true);
       
      }
    }}>
      <td data-label="№ Заказа:"><p>
        {order.id}
      </p></td>
      <td data-label="Дата:">
        {new Date(order.createdAt).toLocaleString("uk-UA", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </td>
      <td data-label="Товары:"><div className=" order-pictures">
            {order.items.map(el=>(
              <div  key={el.productId} className="picture-block">
                <img src={assetUrl(el.img)} alt="" loading="lazy" decoding="async" />
                <span>{el.quantity} шт</span>
              </div>
              
            ))}
          </div></td>
      <td data-label="Статус:">
        <span
          className={`status-item ${getOrderStatusClass(order.status)}`}
        >
          {order.status}
        </span>
      </td>
      <td data-label="Сумма:">${Math.round(order.totalAmount * 10) / 10}</td>
    </tr>
  );
}
