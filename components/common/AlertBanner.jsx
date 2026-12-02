
    const VARIANT_STYLES = {
        warning: 'bg-yellow-50 text-yellow-800 border-yellow-300',
        error: 'bg-red-50 text-red-800 border-red-300',
        info: 'bg-blue-50 text-blue-800 border-blue-300',
    };

export default function AlertBanner({message = "",variant}){

    if(!message) return null;

 return (
        <div
          role="alert"
          className={`p-3 rounded-lg border text-sm font-medium ${
            VARIANT_STYLES[variant] ?? VARIANT_STYLES.warning
          }`}
        >
          {message}
        </div>
      );

}