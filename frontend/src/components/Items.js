import React,{useState,useEffect, useContext} from 'react';
import Item from './Item';
import ShowFullItem from './ShowFullItem/ShowFullItem';
import { apiUrl } from '../config';
import LoadingPlaceholder from './LoadingPlaceholder';
import { AppContext } from '../context';

export function Items({ items, onAdd, loadCatalog, isLoading }) {
  const{user, loading:isUserLoading}=useContext(AppContext)

  const [favoritesList, setFavoritesList] = useState([])
  const [ , setAreFavoritesLoading] = useState(true);
   const [mode,setMode] = useState('user')
    const[isFullItemModalOpen,setIsFullItemModalOpen]=useState(false)
    const [selectItem,setSelectItem]=useState({})
    useEffect(() => {
        if(isUserLoading) return;
        if(!user|| user.role==='seller'){
          setFavoritesList([]);
          setAreFavoritesLoading(false);
          return;
        }
        let isMounted= true;

        async function loadFavorites(){
          try{
            const response = await fetch(apiUrl('/favorites'),{
              credentials:"include",
            });
            if(!response.ok)throw new Error('Не удалось загрузить избранное ');
            const favorites= await response.json();
            if(isMounted) setFavoritesList(favorites);

          }catch (error){
            console.log(error);
          } finally {
            if(isMounted) setAreFavoritesLoading(false)
          }
        }
  
      loadFavorites();

      return () => {
        isMounted = false;
      };
    }, [isUserLoading,user]);
  return (
    <main className="product-grid">
      {isLoading? (
        <LoadingPlaceholder variant="cards" count={6} />
      ) : items&&items.map((item) =>(
         <Item key={item.id} item={item} onAdd={onAdd} setMode={setMode} isFav={favoritesList.some(el=>el.id===item.id)} setIsFullItemModalOpen={setIsFullItemModalOpen}  setSelectItem={setSelectItem}/>
      ))}
      {isFullItemModalOpen && (
                        <ShowFullItem
                        loadCatalog={loadCatalog}
                        onAdd={onAdd}
                          item={selectItem}
                          onClose={() =>{setIsFullItemModalOpen(false);document.body.style.overflow = 'auto'}}
                          mode={mode}
                        />
                      )}
    </main>
  );
}

export default Items;
