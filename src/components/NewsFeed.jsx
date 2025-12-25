const NewsFeed = ({ news }) => {
    return (
        <div className="card" style={{ maxHeight: 300, overflowY: "auto" }}>
            <h3 className="section-title">Новости</h3>
            {news.map((post) => (
            <div key={post.id} style={{ marginBottom: 16 }}>
                <img
                src={post.image}
                alt=""
                style={{ width: "100%", borderRadius: 12 }}
                />
                 <p>{post.text}</p>
            </div>
            ))}
        </div>
    );
};

export default NewsFeed;