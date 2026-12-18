import { Component, signal } from '@angular/core';
import { Skill } from './models/skill.model';
import { SkillService } from '../services/skill.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('praveen-portfolio');

    skills: Skill[] = [];

  isEditing = false;

  skillForm: Skill = this.emptySkill();

  constructor(private skillService: SkillService) {}

  async ngOnInit(): Promise<void> {

    await this.skillService.loadSkills();

    this.skillService.skills$.subscribe(data => {
      this.skills = data;
    });
  }

  emptySkill(): Skill {
    return {
      id: 0,
      name: '',
      category: 'Frontend',
      level: 80,
      icon: 'bi bi-code-slash'
    };
  }

  saveSkill(): void {

    if (!this.skillForm.name.trim()) {
      alert('Please enter skill name');
      return;
    }

    if (
      this.skillForm.level < 1 ||
      this.skillForm.level > 100
    ) {
      alert('Skill level must be between 1 and 100');
      return;
    }

    if (this.isEditing) {
      this.skillService.updateSkill(this.skillForm);
    } else {
      this.skillService.addSkill(this.skillForm);
    }

    this.resetForm();
  }

  editSkill(skill: Skill): void {

    this.skillForm = { ...skill };

    this.isEditing = true;

    document.getElementById('skills')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

  deleteSkill(id: number): void {

    const confirmed = confirm(
      'Are you sure you want to delete this skill?'
    );

    if (confirmed) {
      this.skillService.deleteSkill(id);
    }
  }

  resetForm(): void {
    this.skillForm = this.emptySkill();
    this.isEditing = false;
  }

  resumeName = 'Praveen_Kumar_Angular_Developer.pdf';

private readonly resumeStorageKey = 'portfolio_resume';

uploadResume(event: Event): void {

  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (!allowedTypes.includes(file.type)) {
    alert('Please upload a PDF, DOC or DOCX file.');
    input.value = '';
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert('Resume size should not exceed 2 MB.');
    input.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    try {
      localStorage.setItem(
        this.resumeStorageKey,
        JSON.stringify({
          name: file.name,
          data: reader.result
        })
      );

      this.resumeName = file.name;
      alert('Resume uploaded successfully!');
    } catch {
      alert('Unable to save resume. Browser storage may be full.');
    }
  };

  reader.readAsDataURL(file);

  input.value = '';
}

downloadResume(): void {

  const savedResume = localStorage.getItem(
    this.resumeStorageKey
  );

  if (!savedResume) {
    alert('Please upload your resume first.');
    return;
  }

  const resume = JSON.parse(savedResume);

  const link = document.createElement('a');

  link.href = resume.data;
  link.download = resume.name;

  link.click();
}

deleteResume(): void {

  localStorage.removeItem(this.resumeStorageKey);

  this.resumeName = 'Praveen_Kumar_Angular_Developer.pdf';

  alert('Uploaded resume removed.');
}

}
