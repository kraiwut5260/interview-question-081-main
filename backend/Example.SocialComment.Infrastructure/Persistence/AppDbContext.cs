using Example.SocialComment.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Example.SocialComment.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Post> Posts => Set<Post>();

    public DbSet<Comment> Comments => Set<Comment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Post>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.AuthorName).IsRequired().HasMaxLength(200);
            entity.Property(p => p.ImageUrl).HasMaxLength(2000);
            entity.HasMany(p => p.Comments)
                  .WithOne(c => c.Post)
                  .HasForeignKey(c => c.PostId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Comment>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.Property(c => c.AuthorName).IsRequired().HasMaxLength(200);
            entity.Property(c => c.Text).IsRequired().HasMaxLength(1000);
        });

        // Seed data reproducing the "IT 08-1" mockup: one post by "Change can"
        // with an existing comment from "Blend 285" (the app's current user).
        modelBuilder.Entity<Post>().HasData(new Post
        {
            Id = 1,
            AuthorName = "Change can",
            Content = null,
            ImageUrl = "2.xx&_nc_gid=9gDg5Z9I8orwJE28iBeFLA&_nc_ss=7a3a8&oh=00_AQXhuyJkaSf3hm9qRSYP3YgZzApCSIWzYVFWxNiaYt5XTg&oe=6B39E68D",
            CreatedAt = new DateTime(2021, 10, 16, 16, 0, 0, DateTimeKind.Utc)
        });

        // modelBuilder.Entity<Comment>().HasData(new Comment
        // {
        //     Id = 1,
        //     PostId = 1,
        //     AuthorName = "Blend 285",
        //     Text = "have a good day",
        //     CreatedAt = new DateTime(2021, 10, 16, 16, 5, 0, DateTimeKind.Utc)
        // });
    }
}
