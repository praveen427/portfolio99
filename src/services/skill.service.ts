import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { Skill } from '../app/models/skill.model';

@Injectable({
  providedIn: 'root'
})
export class SkillService {

  private readonly storageKey = 'portfolio_skills';

  private skillsSubject = new BehaviorSubject<Skill[]>([]);

  skills$ = this.skillsSubject.asObservable();

  constructor(private http: HttpClient) {}

  async loadSkills(): Promise<void> {

    const savedData = localStorage.getItem(this.storageKey);

    if (savedData) {
      this.skillsSubject.next(JSON.parse(savedData));
      return;
    }

    const skills = await firstValueFrom(
      this.http.get<Skill[]>('assets/skills.json')
    );

    this.skillsSubject.next(skills);
    this.saveToStorage(skills);
  }

  getSkills(): Skill[] {
    return this.skillsSubject.value;
  }

  addSkill(skill: Skill): void {

    const skills = this.getSkills();

    const newSkill = {
      ...skill,
      id: Date.now()
    };

    this.updateStorage([...skills, newSkill]);
  }

  updateSkill(updatedSkill: Skill): void {

    const skills = this.getSkills().map(skill =>
      skill.id === updatedSkill.id
        ? updatedSkill
        : skill
    );

    this.updateStorage(skills);
  }

  deleteSkill(id: number): void {

    const skills = this.getSkills().filter(
      skill => skill.id !== id
    );

    this.updateStorage(skills);
  }

  private updateStorage(skills: Skill[]): void {
    this.skillsSubject.next(skills);
    this.saveToStorage(skills);
  }

  private saveToStorage(skills: Skill[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(skills)
    );
  }
}
