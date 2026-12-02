import MiniTree from "../tree/MiniTree";

export default function RegionMiniGrid({regions = [],treesByRegion ={}}){
    if(regions.length === 0 ){
        return (
            <p>地域データがありません</p>
        )
    }
  return (
        <section aria-label="8地域の状況" className="w-full">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {regions.map((region) => (
              <MiniTree
                key={region.code}
                region={region}
                tree={treesByRegion[region.code]}
              />
            ))}
          </div>
        </section>
      );
}