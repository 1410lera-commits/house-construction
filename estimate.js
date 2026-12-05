const prices = {
  foundation: {'Ленточный':8200,'Плитный':10500,'Столбчатый':5800},
  walls: {'Кирпич':21000,'Дерево':16500,'Газобетон':14800},
  roof: {'Плоская':6200,'Скатная':8100},
  options: {'Балкон':150000,'Терраса':290000,'Гараж':620000}
};

function calculate(input) {
  const {area,floors,foundation,walls,roof,options}=input;
  if (!Number.isFinite(area) || area<20 || area>1500 || ![1,2,3].includes(floors))
    throw new Error('Проверьте площадь дома и этажность.');
  for (const [group,choice] of Object.entries({foundation,walls,roof})) {
    if (!Object.hasOwn(prices[group],choice)) throw new Error('Выберите конструкцию дома.');
  }
  if (!Array.isArray(options) || !options.every(x=>Object.hasOwn(prices.options,x)))
    throw new Error('Проверьте дополнительные опции.');
  const footprint=area/floors;
  const lines=[
    ['Фундамент',Math.round(footprint*prices.foundation[foundation])],
    ['Стены',Math.round(area*prices.walls[walls]*(1+0.07*(floors-1)))],
    ['Крыша',Math.round(footprint*prices.roof[roof])]
  ];
  for (const name of new Set(options)) lines.push([name,prices.options[name]]);
  return {lines,total:lines.reduce((sum,row)=>sum+row[1],0)};
}
module.exports={prices,calculate};
