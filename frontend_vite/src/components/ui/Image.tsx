export default function Image({
    src,
    alt,
    className,
    width,
    height,
    priority,
    ...props
}: any) {
    return (
        <img
            src={src}
            alt={alt || ""}
            className={className}
            width={width}
            height={height}
            {...props}
        />
    );
}
