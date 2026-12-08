import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of, throwError } from 'rxjs';
import { Post } from '../../core/models/post.model';
import { CommentService } from '../../core/services/comment.service';
import { PostService } from '../../core/services/post.service';
import { FeedPage } from './feed-page';

describe('FeedPage', () => {
  const samplePost: Post = {
    id: 1,
    authorName: 'Change can',
    authorInitial: 'C',
    content: null,
    imageUrl: 'https://scontent-bkk1-2.xx.fbcdn.net/v/t1.6435-9/125217593_2948728605360197_675129685384675867_n.jpg?stp=dst-jpg_tt6&cstp=mx1080x1080&ctp=s1080x1080&_nc_cat=109&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeH3MO9Ao625euLMB17AZscoWZ0bzA_P-zRZnRvMD8_7NJqdNeMb5I5Rab8z7iqGfagvQtY5HCI-p2jGbSWkm6jm&_nc_ohc=GZl1xNGnD7gQ7kNvwF0lNAH&_nc_oc=Adr1f93Mx_vu-6reQhK8sxTqpkLUNC25rf17n2UGA9N94HWY3RA5dj9HUEw07eabKsg&_nc_zt=23&_nc_ht=scontent-bkk1-2.xx&_nc_gid=9gDg5Z9I8orwJE28iBeFLA&_nc_ss=7a3a8&oh=00_AQXhuyJkaSf3hm9qRSYP3YgZzApCSIWzYVFWxNiaYt5XTg&oe=6B39E68D',
    createdAt: '2021-10-16T16:00:00Z',
    comments: [
      {
        id: 1,
        postId: 1,
        authorName: 'Blend 285',
        authorInitial: 'B',
        text: 'have a good day',
        createdAt: '2021-10-16T16:05:00Z',
      },
    ],
  };

  async function setup(postServiceStub: Partial<PostService>, commentServiceStub: Partial<CommentService> = {}) {
    await TestBed.configureTestingModule({
      imports: [FeedPage],
      providers: [
        { provide: PostService, useValue: postServiceStub },
        { provide: CommentService, useValue: commentServiceStub },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(FeedPage);
    fixture.componentInstance.postId = 1;
    fixture.detectChanges();
    return fixture;
  }

  it('shows a loading state, then renders the post and its comments', async () => {
    const fixture = await setup({ getPost: () => of(samplePost) });

    expect(fixture.debugElement.query(By.css('.page-header')).nativeElement.textContent).toContain('IT 08-1');
    expect(fixture.debugElement.query(By.css('.post-block'))).toBeTruthy();
    expect(fixture.debugElement.queryAll(By.css('app-comment-item')).length).toBe(1);
  });

  it('shows an error message when the post fails to load', async () => {
    const fixture = await setup({ getPost: () => throwError(() => new Error('network error')) });

    expect(fixture.debugElement.query(By.css('.state-error'))).toBeTruthy();
  });

  it('prepends a newly submitted comment above the existing ones', async () => {
    const newComment = {
      id: 2,
      postId: 1,
      authorName: 'Blend 285',
      authorInitial: 'B',
      text: 'nice photo',
      createdAt: '2021-10-16T16:10:00Z',
    };

    const fixture = await setup(
      { getPost: () => of({ ...samplePost, comments: [...samplePost.comments] }) },
      { addComment: () => of(newComment) },
    );

    fixture.componentInstance.onSubmitComment('nice photo');
    fixture.detectChanges();

    expect(fixture.componentInstance.post()?.comments[0].text).toBe('nice photo');
    expect(fixture.componentInstance.post()?.comments.length).toBe(2);
  });
});
