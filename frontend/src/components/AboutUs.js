import React from "react";
import { LiaTruckSolid } from "react-icons/lia";
import { PiArmchair } from "react-icons/pi";
import { CiStar } from "react-icons/ci";
import qualityImage from "../img/quality.webp";
import styleImage from "../img/style.webp";
import careImage from "../img/care.webp";
import { Link } from "react-router-dom";

export default function AboutUs() {
  const cards = [
    {
      id:1,
      icon: <CiStar />,
      title: "Качество и надежность",
      text: "Мы сотрудничаем только с проверенными производителями, гарантируя долговечность и безопасность каждого товара.",
      image: qualityImage,
    },
    {
      id:2,
      icon: <PiArmchair />,
      title: "Стиль и актуальность",
      text: "Наши эксперты следят за мировыми трендами, чтобы предложить вам современные и эстетичные решения для интерьера.",
      image: styleImage,
    },
    {
      id:3,
      icon: <LiaTruckSolid />,
      title: "Забота о клиенте",
      text: "Мы стремимся обеспечить лучший сервис на каждом этапе — от выбора товара до его доставки в ваш дом.",
      image: careImage,
    },
  ];
  return (
    <div className="info-desck">
      <div className="info-wrapper">
        <h1> О нас </h1>
        <p className="info-description">
          <strong>House Staff</strong> — ваш путеводитель в мире уюта и
          функционального дизайна. Мы — команда энтузиастов, объединенных общей
          страстью к созданию идеального домашнего пространства. Наша миссия —
          сделать процесс обустройства дома простым, вдохновляющим и доступным
          для каждого. Мы не просто продаем мебель и декор. Мы тщательно
          отбираем и создаем коллекции, которые помогают вам выразить свою
          индивидуальность и наполнить дом теплом и гармонией.
        </p>
        <div className="card-wrapper ">
          {cards.map((el)=>(
            <div className="qualities surface-card" key={el.id}>
              <div className="icon">
                {el.icon}
              </div>
              <h3>{el.title}</h3>
              <p>{el.text}</p>
              <img src={el.image} alt="" />
            </div>
          ))}
        </div>
        <Link to='/' className="action-button"> Перейти в каталог</Link>
      </div>
    </div>
  );
}
