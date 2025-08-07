import Image from "next/image";

function HomePage() {
    return (
        <div className="m-5 flex items-center justify-center p-5 gap-8">
            <div className="flex-1">
                <h1 className="font-bold text-4xl mb-4">
                    hey, <span className="block">i'm selimhan</span>
                </h1>
                <p className="text-lg">
                    a student who’s always curious about how things work.
                    figuring things out and sharing what i learn along the way.
                    glad you stopped by my site, <span className="font-medium">welcome</span>.
                </p>


            </div>
            <div className="flex-1 flex justify-center">
                <Image
                    className="border-black image-render-pixel"
                    src="/pixel-art.png"
                    alt="pixel art of selimhan"
                    width={250}
                    height={250}
                />
            </div>
        </div>
    );
}

export default HomePage;
