import React from "react";
import {Routes, Route, Navigate} from "react-router-dom";
import Contacts from "./components/Contacts";
import CartItems from "./components/CartItems";
import MenuItems from "./components/MenuItems";
import ItemPage from "./components/ItemPage";

const UseRoutes = () => {
  return (
    <Routes>
      <Route path="/contacts" element={<Contacts/>}/>
      <Route path="/cart" element={<CartItems/>}/>
      <Route path="/item/:id" element={<ItemPage/>}/>
      <Route path="/" element={<MenuItems/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}

export default UseRoutes;
