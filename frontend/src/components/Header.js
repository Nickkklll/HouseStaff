import { useState } from 'react'
import { FaShoppingCart } from 'react-icons/fa'
import { Link, useLocation,useNavigate } from 'react-router-dom'
import Order from './Order';
import { useContext } from 'react';
import { AppContext } from '../context';
import { IoExit } from "react-icons/io5";
import LoadingPlaceholder from './LoadingPlaceholder';
import { RiMenuFold2Line } from "react-icons/ri";


const showOrders=(props)=>{
  let summa=0
  props.orders.forEach(el=> summa+= Number.parseFloat(el.price * el.count ) )
  return (<>
    <div className="shop-cart__items">
      {props.orders.map(el =>(
              <Order   key={el.id} item={el} onDelete={props.onDelete}  onChangeCount={props.onChangeCount}/>
       ))}
    </div>
    <div className="result-block">
      <p className="summa">Сумма: {new Intl.NumberFormat().format(summa)}$</p>
      <button className=' action-button buyButton' onClick={props.createOrder}>Купить</button>
    </div>
  </>)
}

const showNothing=()=>{
  return (<div className='empty'>
    <h2>Товаров нет</h2>  
 </div>)
}

export default function Header({ orders = [], onDelete, onChangeCount, createOrder,locationArea ,setIsOpenBurger}) {
  const navigate = useNavigate();
  const { user, logout, cartLoading } = useContext(AppContext);
  // Видимость выпадающей корзины в шапке.
  const [cartOpen, setCartOpen] = useState(false);
  const location = useLocation();
  
 
  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <>
      <div className={`head ${locationArea === 'cabinet' ? 'head--cabinet' : ''}`}>
      {locationArea==='cabinet'&&(<RiMenuFold2Line className='burger-icon' onClick={()=>setIsOpenBurger(true)}/>)}
       <span ><Link to='/' className={`logo ${locationArea==='cabinet'&&'cabinet-logo'}`}>House Staff</Link></span>
       <ul className="nav">
        <li><Link to='/aboutUs'>О нас</Link> </li>
        <li><Link to='/contact'>Контакты</Link></li>
        <li>{user ?location.pathname.startsWith('/cabinet')?( <span className='exit-button cabinet-head-button cabinet-header-logout' onClick={handleLogout}><IoExit />Выйти</span>):(
          <>
            <Link to='/cabinet/overview' className='log-btn'>Кабинет</Link>
          </>
        ) : (
          <Link to="/login" className='log-btn'>Войти в кабинет</Link>
        )}</li>
       </ul>
        {!location.pathname.startsWith('/cabinet')?(<><FaShoppingCart className={`shop-cart-button ${cartOpen&&'active'}`} onClick={()=>setCartOpen(!cartOpen)} />
       {cartOpen&&(
        <div className='shop-cart'>
            {cartLoading ? <LoadingPlaceholder variant="rows" count={2} />
              : orders.length > 0
              ? showOrders({ orders, onDelete, onChangeCount, createOrder })
              : showNothing()}
        </div>
       )}</>):null}
       
    </div>
    
    </>
 
  )
}
