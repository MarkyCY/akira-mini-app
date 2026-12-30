import ShowUser from "@/components/Home/User/showUser";

type PageProps = {
    params: Promise<{ user_id: string }>;
};

export default async function UserPage({ params }: PageProps) {
    const resolvedParams = await params;
    const { user_id } = resolvedParams;

    const userIdNumber = Number(user_id);

    return (
        <div className="w-full h-auto max-w-sm mx-auto">
            <ShowUser user_id={userIdNumber} />
        </div>
    );
}