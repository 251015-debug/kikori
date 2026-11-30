import Image  from "next/image"
import TreeImage from "./TreeImage"
import TreeGauge from "./TreeGauge"

export default function BigTree({tree}){
    return (
        <section>
            <TreeImage variant="notched" size="large"/>
            <TreeGauge percent={tree.gaugePercent}/>
        </section>
    )
}