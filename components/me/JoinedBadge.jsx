export default function JoinedBadge({isJoined = false}){
    if(!isJoined) return null;
       return (
        <span className="inline-block rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
          参加済み
        </span>
      );
}